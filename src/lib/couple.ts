import type { SupabaseClient } from "@supabase/supabase-js";

export type Couple = {
  id: string;
  inviter_id: string;
  invitee_id: string | null;
  invite_code: string;
  accepted_at: string | null;
};

export type SharedItem = {
  id: string;
  from_user: string;
  kind: "insight" | "date";
  date_type: string | null;
  body: string;
  proposed_when: string | null;
  status: "sent" | "accepted" | "another_time" | "seen";
  created_at: string;
};

export const DATE_TYPES = [
  { id: "check-in", label: "10-minute check-in", hint: "Phones away. Each share one high and one low from the week." },
  { id: "appreciation", label: "Appreciation swap", hint: "Each say three specific things you noticed and liked about the other lately." },
  { id: "task", label: "Tackle one task together", hint: "Pick one small job that keeps slipping and do it side by side, start to finish." },
  { id: "feelings", label: "Share how I'm feeling", hint: "A gentle heads-up about something on your mind, and an ask to talk about it." },
];

export function dateTypeLabel(id: string | null) {
  return DATE_TYPES.find((d) => d.id === id)?.label ?? "A Date";
}

export async function getCouple(supabase: SupabaseClient, userId: string) {
  const { data } = await supabase
    .from("couples")
    .select("id, inviter_id, invitee_id, invite_code, accepted_at")
    .or(`inviter_id.eq.${userId},invitee_id.eq.${userId}`)
    .maybeSingle<Couple>();
  const linked = !!data?.invitee_id;
  let partnerName: string | null = null;
  if (linked) {
    const { data: name } = await supabase.rpc("partner_first_name");
    partnerName = (name as string | null) || "your partner";
  }
  return { couple: data ?? null, linked, partnerName };
}
