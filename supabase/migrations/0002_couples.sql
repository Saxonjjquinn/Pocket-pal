-- Pocket Pal: Step 3. Linking two partners, and sharing chosen insights and Dates.
-- Each partner's own talks, onboarding and saved insights stay private. Only shared_items cross over.

create table public.couples (
  id uuid primary key default gen_random_uuid(),
  inviter_id uuid not null references auth.users (id) on delete cascade,
  invitee_id uuid references auth.users (id) on delete set null,
  invite_code text not null unique default replace(gen_random_uuid()::text, '-', ''),
  created_at timestamptz not null default now(),
  accepted_at timestamptz
);
create unique index couples_one_per_inviter on public.couples (inviter_id);
create unique index couples_one_per_invitee on public.couples (invitee_id) where invitee_id is not null;

create table public.shared_items (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples (id) on delete cascade,
  from_user uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('insight', 'date')),
  date_type text,
  body text not null check (char_length(body) <= 4000),
  proposed_when text,
  status text not null default 'sent' check (status in ('sent', 'accepted', 'another_time', 'seen')),
  created_at timestamptz not null default now(),
  responded_at timestamptz
);
create index shared_items_couple_idx on public.shared_items (couple_id, created_at desc);

-- True when the signed-in user is one of the couple's two partners.
create or replace function public.is_couple_member(c uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.couples
    where id = c and (inviter_id = auth.uid() or invitee_id = auth.uid())
  );
$$;

-- Lets an invited partner join by code without being able to browse other invites.
create or replace function public.accept_invite(code text)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  c public.couples;
begin
  if me is null then raise exception 'not signed in'; end if;
  select * into c from public.couples where invite_code = code for update;
  if not found then raise exception 'invite not found'; end if;
  if c.inviter_id = me then raise exception 'own invite'; end if;
  if c.invitee_id is not null and c.invitee_id <> me then raise exception 'invite already used'; end if;
  if exists (select 1 from public.couples where (inviter_id = me or invitee_id = me) and id <> c.id) then
    raise exception 'already linked';
  end if;
  update public.couples set invitee_id = me, accepted_at = now() where id = c.id;
  return c.id;
end;
$$;

-- Partner's first name for display, without exposing the rest of their profile.
create or replace function public.partner_first_name()
returns text language sql stable security definer set search_path = public as $$
  select p.display_name from public.couples c
  join public.profiles p on p.id = case when c.inviter_id = auth.uid() then c.invitee_id else c.inviter_id end
  where (c.inviter_id = auth.uid() or c.invitee_id = auth.uid()) and c.invitee_id is not null
  limit 1;
$$;

revoke all on function public.accept_invite(text) from public, anon;
grant execute on function public.accept_invite(text) to authenticated;
grant execute on function public.partner_first_name() to authenticated;
grant execute on function public.is_couple_member(uuid) to authenticated;

alter table public.couples enable row level security;
alter table public.shared_items enable row level security;

create policy "members read couple" on public.couples
  for select using (inviter_id = auth.uid() or invitee_id = auth.uid());
create policy "create own invite" on public.couples
  for insert with check (inviter_id = auth.uid() and invitee_id is null);
create policy "either partner can unlink" on public.couples
  for delete using (inviter_id = auth.uid() or invitee_id = auth.uid());

create policy "members read shared" on public.shared_items
  for select using (public.is_couple_member(couple_id));
create policy "send to own couple" on public.shared_items
  for insert with check (from_user = auth.uid() and public.is_couple_member(couple_id));
create policy "recipient responds" on public.shared_items
  for update using (public.is_couple_member(couple_id) and from_user <> auth.uid())
  with check (public.is_couple_member(couple_id) and from_user <> auth.uid());
create policy "sender can delete" on public.shared_items
  for delete using (from_user = auth.uid());

-- The recipient may only change the response fields, never the message itself.
revoke update on public.shared_items from authenticated;
grant update (status, responded_at) on public.shared_items to authenticated;
