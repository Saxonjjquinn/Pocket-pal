export type Profile = {
  id: string;
  display_name: string | null;
  conditions: string[];
  patterns: string[];
  pattern_notes: string | null;
  kids_count: string | null;
  kids_ages: string | null;
  partner_name: string | null;
  partner_adhd: string | null;
  partner_age: number | null;
  partner_treatment: PartnerTreatment | null;
  onboarded_at: string | null;
};

export const CONDITIONS = [
  "ADHD",
  "Autism",
  "Anxiety",
  "Depression",
  "Postnatal depression",
  "Bipolar",
  "PTSD",
  "OCD",
  "PMDD / PMS",
  "Perimenopause / menopause",
  "Burnout",
  "Chronic stress",
  "Chronic pain or illness",
  "Grief or loss",
];

// A free-text condition is stored in the same list as "Other: <text>".
export const OTHER_PREFIX = "Other: ";

export const PATTERNS = [
  "I take over tasks instead of asking",
  "I nag or remind a lot",
  "I go quiet when I'm hurt",
  "I keep score",
  "I get angry fast when tired",
  "I find it hard to ask for help",
];

export const PARTNER_ADHD = ["Diagnosed", "Suspected", "We both have ADHD"];

export type Medication = { name: string; dose: string };
export type PartnerTreatment = { types?: string[]; medications?: Medication[]; other?: string };

export const TREATMENTS = [
  "Medication",
  "Therapy / counselling",
  "ADHD coaching",
  "Exercise",
  "Other",
  "No treatment",
  "Not sure",
];
