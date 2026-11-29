"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function saveInsight(messageId: string | null, body: string): Promise<{ id: string } | { error: string }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Sign in to save insights." };
  const text = body.trim().slice(0, 4000);
  if (!text) return { error: "Nothing to save." };
  const title = text.split(/(?<=[.!?])\s/)[0].slice(0, 80);
  const { data, error } = await supabase
    .from("insights")
    .insert({ user_id: user.id, message_id: messageId, title, body: text })
    .select("id")
    .single();
  if (error) return { error: "Couldn't save that insight." };
  revalidatePath("/saved");
  return { id: data.id };
}

export async function deleteInsight(id: string) {
  const supabase = await createClient();
  await supabase.from("insights").delete().eq("id", id);
  revalidatePath("/saved");
}
