import { requireOnboardedUser } from "@/lib/session";
import { getCouple } from "@/lib/couple";
import Chat, { type ChatMessage } from "./chat";

export default async function TalkPage({ searchParams }: { searchParams: Promise<{ new?: string }> }) {
  const { supabase, user } = await requireOnboardedUser();
  const { linked, partnerName } = await getCouple(supabase, user.id);
  const { new: fresh } = await searchParams;

  let conversationId: string | null = null;
  let messages: ChatMessage[] = [];
  if (!fresh) {
    const { data: conv } = await supabase
      .from("conversations")
      .select("id")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (conv) {
      conversationId = conv.id;
      const { data } = await supabase
        .from("messages")
        .select("id, role, content, via_voice")
        .eq("conversation_id", conv.id)
        .order("created_at", { ascending: true })
        .limit(200);
      messages = (data ?? []).map((m) => ({ id: m.id, role: m.role, content: m.content, viaVoice: m.via_voice }));
    }
  }

  return <Chat key={conversationId ?? "new"} initialConversationId={conversationId} initialMessages={messages} partnerName={linked ? partnerName : null} />;
}
