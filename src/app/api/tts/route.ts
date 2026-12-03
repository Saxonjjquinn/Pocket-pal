import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const maxDuration = 60;

// A soft, warm female voice for "Listen", from ElevenLabs.
// Default is "Sarah" (soft, reassuring). Set ELEVENLABS_VOICE_ID to use another voice,
// for example an Australian one from the ElevenLabs Voice Library.
const DEFAULT_VOICE = "EXAVITQu4vr4xnSDxMaL";

export async function POST(req: Request) {
  const key = process.env.ELEVENLABS_API_KEY;
  // No key yet: the app falls back to the device's own voice.
  if (!key) return new Response("Voice isn't set up.", { status: 503 });

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return new Response("Sign in first.", { status: 401 });

  const body = (await req.json().catch(() => null)) as { text?: string } | null;
  const text = body?.text?.trim();
  if (!text) return new Response("Nothing to read.", { status: 400 });

  const voice = process.env.ELEVENLABS_VOICE_ID || DEFAULT_VOICE;
  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voice)}?output_format=mp3_44100_128`,
    {
      method: "POST",
      headers: { "xi-api-key": key, "Content-Type": "application/json", Accept: "audio/mpeg" },
      body: JSON.stringify({
        text: text.slice(0, 4000),
        model_id: "eleven_multilingual_v2",
        // Steady and gentle rather than dramatic.
        voice_settings: { stability: 0.6, similarity_boost: 0.8, style: 0.15, use_speaker_boost: true, speed: 0.95 },
      }),
    },
  );
  if (!res.ok || !res.body) {
    console.error("tts failed", res.status, await res.text().catch(() => ""));
    return new Response("Voice failed.", { status: 502 });
  }
  return new Response(res.body, { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" } });
}
