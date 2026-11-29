"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DATE_TYPES, getCouple } from "@/lib/couple";

async function linkedContext() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { couple, linked } = await getCouple(supabase, user.id);
  return { supabase, user, couple: linked ? couple : null };
}

export async function createInvite() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { couple } = await getCouple(supabase, user.id);
  if (!couple) await supabase.from("couples").insert({ inviter_id: user.id });
  revalidatePath("/partner");
}

export async function unlink() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { couple } = await getCouple(supabase, user.id);
  if (couple) await supabase.from("couples").delete().eq("id", couple.id);
  revalidatePath("/partner");
}

export async function sendDate(formData: FormData): Promise<{ error?: string; ok?: boolean }> {
  const { supabase, user, couple } = await linkedContext();
  if (!couple) return { error: "Link with your partner first." };
  const dateType = String(formData.get("dateType") ?? "");
  const body = String(formData.get("note") ?? "").trim().slice(0, 1000);
  const when = String(formData.get("when") ?? "").trim().slice(0, 80);
  if (!DATE_TYPES.some((d) => d.id === dateType)) return { error: "Pick a kind of Date." };
  if (!body) return { error: "Add a short note so your partner knows what it's about." };
  const { error } = await supabase.from("shared_items").insert({
    couple_id: couple.id, from_user: user.id, kind: "date", date_type: dateType, body, proposed_when: when || null,
  });
  if (error) return { error: "Couldn't send that Date. Try again." };
  revalidatePath("/partner");
  return { ok: true };
}

export async function shareInsight(body: string): Promise<{ error?: string; ok?: boolean }> {
  const { supabase, user, couple } = await linkedContext();
  if (!couple) return { error: "Invite your partner first, from the Partner tab." };
  const text = body.trim().slice(0, 4000);
  if (!text) return { error: "Nothing to share." };
  const { error } = await supabase.from("shared_items").insert({
    couple_id: couple.id, from_user: user.id, kind: "insight", body: text,
  });
  if (error) return { error: "Couldn't share that. Try again." };
  revalidatePath("/partner");
  return { ok: true };
}

export async function respond(id: string, status: "accepted" | "another_time" | "seen") {
  const { supabase } = await linkedContext();
  await supabase.from("shared_items").update({ status, responded_at: new Date().toISOString() }).eq("id", id);
  revalidatePath("/partner");
  revalidatePath("/home");
}
