"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { CONDITIONS, OTHER_PREFIX, PATTERNS, PARTNER_ADHD, TREATMENTS, type PartnerTreatment } from "@/lib/profile";

export type OnboardingInput = {
  displayName: string;
  conditions: string[];
  conditionsOther: string;
  patterns: string[];
  patternNotes: string;
  kidsCount: string;
  kidsAges: string;
  partnerName: string;
  partnerAdhd: string;
  partnerAge: string;
  partnerTreatment: PartnerTreatment;
};

export async function saveOnboarding(input: OnboardingInput): Promise<{ error: string } | void> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const age = parseInt(input.partnerAge, 10);
  const t = input.partnerTreatment ?? {};
  const types = (t.types ?? []).filter((x) => TREATMENTS.includes(x));
  const treatment: PartnerTreatment = {
    types,
    medications: types.includes("Medication")
      ? (t.medications ?? [])
          .map((m) => ({ name: String(m.name ?? "").trim().slice(0, 60), dose: String(m.dose ?? "").trim().slice(0, 30) }))
          .filter((m) => m.name)
          .slice(0, 6)
      : [],
    other: types.includes("Other") ? String(t.other ?? "").trim().slice(0, 200) : "",
  };
  const { error } = await supabase.from("profiles").upsert({
    id: user.id,
    display_name: input.displayName.trim().slice(0, 60) || null,
    conditions: [
      ...input.conditions.filter((c) => CONDITIONS.includes(c)),
      ...(input.conditionsOther.trim() ? [OTHER_PREFIX + input.conditionsOther.trim().slice(0, 120)] : []),
    ],
    patterns: input.patterns.filter((p) => PATTERNS.includes(p)),
    pattern_notes: input.patternNotes.trim().slice(0, 500) || null,
    kids_count: /^([0-9]|1[0-2])$/.test(input.kidsCount) ? input.kidsCount : null,
    kids_ages:
      input.kidsAges
        .split(",")
        .map((a) => a.trim())
        .filter((a) => /^[0-9]{1,2}$/.test(a))
        .slice(0, 12)
        .join(", ") || null,
    partner_name: input.partnerName.trim().slice(0, 60) || null,
    partner_adhd: PARTNER_ADHD.includes(input.partnerAdhd) ? input.partnerAdhd : null,
    partner_treatment: treatment,
    partner_age: Number.isFinite(age) && age > 15 && age < 110 ? age : null,
    onboarded_at: new Date().toISOString(),
  });
  if (error) {
    console.error("onboarding save failed", error);
    return { error: "We couldn't save your answers. Please try again." };
  }
  redirect("/home");
}
