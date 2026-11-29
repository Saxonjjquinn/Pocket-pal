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
  onboarded_at: string | null;
};

export const CONDITIONS = [
  "ADHD",
  "Bipolar",
  "PMDD / PMS",
  "Depression",
  "Anxiety",
  "PTSD",
  "Chronic stress",
];

export const PATTERNS = [
  "I take over tasks instead of asking",
  "I nag or remind a lot",
  "I go quiet when I'm hurt",
  "I keep score",
  "I get angry fast when tired",
  "I find it hard to ask for help",
];

export const PARTNER_ADHD = ["Diagnosed", "Suspected", "We both have ADHD"];
