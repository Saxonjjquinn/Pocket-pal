-- Pocket Pal: the partner's ADHD treatment, as entered during onboarding.
-- Shape: { "types": ["Medication", "Therapy / counselling", ...], "medications": [{ "name": "...", "dose": "..." }], "other": "..." }
alter table public.profiles add column if not exists partner_treatment jsonb not null default '{}'::jsonb;

-- Newer Supabase projects don't automatically let signed-in users reach new tables.
-- Grant access explicitly; row level security still limits each person to their own rows.
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant execute on all functions in schema public to authenticated;
