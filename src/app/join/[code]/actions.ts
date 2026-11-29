"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const MESSAGES: Record<string, string> = {
  "invite not found": "That invite link isn't valid. Ask your partner to send a new one.",
  "own invite": "This is your own invite. Send it to your partner instead.",
  "invite already used": "That invite has already been used.",
  "already linked": "You're already linked with a partner. Unlink first from the Partner tab.",
};

export async function acceptInvite(code: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { error } = await supabase.rpc("accept_invite", { code });
  if (error) {
    const msg = Object.entries(MESSAGES).find(([k]) => error.message.includes(k))?.[1] ?? "Couldn't join. Please try again.";
    redirect(`/join/${encodeURIComponent(code)}?error=${encodeURIComponent(msg)}`);
  }
  const { data: profile } = await supabase.from("profiles").select("onboarded_at").eq("id", user.id).maybeSingle();
  redirect(profile?.onboarded_at ? "/partner" : "/onboarding");
}
