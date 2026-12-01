import Anthropic from "@anthropic-ai/sdk";
import { createClient } from "@/lib/supabase/server";
import { SYSTEM_INSTRUCTIONS, userContext } from "@/lib/prompt";
import { GUIDE } from "@/lib/knowledge";
import type { Profile } from "@/lib/profile";

export const runtime = "nodejs";
export const maxDuration = 60;

const anthropic = new Anthropic();
const HISTORY_LIMIT = 40;

// Plain-language explanation of an API failure, so the person sees why there's no reply.
function friendlyError(err: unknown): string {
  const status = err instanceof Anthropic.APIError ? err.status : undefined;
  const message = err instanceof Error ? err.message.toLowerCase() : "";
  if (status === 401 || status === 403)
    return "Pocket Pal can't reach its AI right now because the AI key isn't working. (Setup issue: check ANTHROPIC_API_KEY in Vercel.)";
  if (message.includes("credit balance"))
    return "Pocket Pal can't reach its AI right now because the AI account has no credit. (Setup issue: add credit in the Claude Console under Billing.)";
  if (status === 429 || status === 529) return "Pocket Pal is busy right now. Please send that again in a minute.";
  return "Sorry, I lost my train of thought. Please send that again.";
}

export async function POST(req: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return new Response("Sign in to keep talking.", { status: 401 });

  const body = (await req.json().catch(() => null)) as {
    conversationId?: string;
    text?: string;
    viaVoice?: boolean;
  } | null;
  const text = body?.text?.trim();
  if (!text) return new Response("Type or say something first.", { status: 400 });
  if (text.length > 6000) return new Response("That message is too long. Try splitting it up.", { status: 400 });

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle<Profile>();

  let conversationId = body?.conversationId;
  if (!conversationId) {
    const { data, error } = await supabase
      .from("conversations")
      .insert({ user_id: user.id, title: text.slice(0, 60) })
      .select("id")
      .single();
    if (error) return new Response("Couldn't start a conversation. Try again.", { status: 500 });
    conversationId = data.id;
  }

  const { error: insertError } = await supabase.from("messages").insert({
    conversation_id: conversationId,
    user_id: user.id,
    role: "user",
    content: text,
    via_voice: !!body?.viaVoice,
  });
  if (insertError) return new Response("Couldn't save your message. Try again.", { status: 500 });

  const { data: history } = await supabase
    .from("messages")
    .select("role, content")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: false })
    .limit(HISTORY_LIMIT);

  const messages: Anthropic.Beta.BetaMessageParam[] = (history ?? [])
    .reverse()
    .map((m) => ({ role: m.role as "user" | "assistant", content: m.content }));
  // The API needs the conversation to start with a user turn.
  while (messages.length && messages[0].role !== "user") messages.shift();

  const stream = anthropic.beta.messages.stream({
    model: "claude-opus-5-5",
    max_tokens: 16000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    thinking: { type: "adaptive" },
    output_config: { effort: "medium" },
    system: [
      { type: "text", text: SYSTEM_INSTRUCTIONS },
      { type: "text", text: GUIDE, cache_control: { type: "ephemeral" } },
      { type: "text", text: userContext(profile ?? null) },
    ],
    messages,
  });

  const encoder = new TextEncoder();
  const convId: string = conversationId!;
  const readable = new ReadableStream({
    async start(controller) {
      let full = "";
      try {
        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            full += event.delta.text;
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        const final = await stream.finalMessage();
        if (final.stop_reason === "refusal" && !full) {
          full =
            "I'm not able to help with that one. If you're going through something serious, please reach out to someone you trust or a local crisis line.";
          controller.enqueue(encoder.encode(full));
        }
        if (full) {
          await supabase.from("messages").insert({
            conversation_id: convId,
            user_id: user.id,
            role: "assistant",
            content: full,
          });
        }
      } catch (err) {
        console.error("chat stream failed", err);
        controller.enqueue(encoder.encode((full ? "\n\n" : "") + friendlyError(err)));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Conversation-Id": convId,
    },
  });
}
