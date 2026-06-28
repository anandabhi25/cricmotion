-- CricMotion Supabase starter schema
-- Run this in the Supabase SQL editor.
-- Do not paste the file path or any CLI command text into the editor.
-- The app upserts the user profile after signup, so no auth trigger is required here.

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text,
  email text,
  city text not null default 'Pune',
  role text not null default 'player',
  skill_level text,
  preferred_format text,
  batting_style text,
  bowling_style text,
  training_goal text,
  avatar_url text,
  whatsapp_opt_in boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create table if not exists public.venues (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  locality text not null,
  city text not null default 'Pune',
  address text,
  price_per_hour numeric(10,2) not null default 0,
  rating numeric(3,2) not null default 0,
  best_for text,
  slot_summary text,
  whatsapp_number text,
  upi_enabled boolean not null default true,
  ai_ready boolean not null default true,
  active boolean not null default true,
  facilities text[] not null default '{}'::text[],
  ai_ready_tags text[] not null default '{}'::text[],
  payment_options text[] not null default array['UPI', 'Pay at Venue'],
  cover_image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists venues_set_updated_at on public.venues;
create trigger venues_set_updated_at
before update on public.venues
for each row execute function public.set_updated_at();

create index if not exists venues_city_locality_idx on public.venues (city, locality);
create index if not exists venues_active_idx on public.venues (active);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  venue_id uuid not null references public.venues(id) on delete restrict,
  booking_date date not null default current_date,
  start_time time not null default '19:00:00',
  end_time time,
  price numeric(10,2) not null default 0,
  status text not null default 'confirmed',
  payment_status text not null default 'unpaid',
  whatsapp_confirmation_sent boolean not null default false,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists bookings_set_updated_at on public.bookings;
create trigger bookings_set_updated_at
before update on public.bookings
for each row execute function public.set_updated_at();

create index if not exists bookings_profile_id_idx on public.bookings (profile_id);
create index if not exists bookings_venue_id_idx on public.bookings (venue_id);
create index if not exists bookings_status_idx on public.bookings (status);

create table if not exists public.practice_sessions (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  session_type text not null check (session_type in ('batting', 'bowling', 'fielding')),
  clip_path text,
  clip_bucket text,
  clip_mime_type text,
  clip_duration_seconds integer,
  capture_method text default 'manual',
  captured_at timestamptz,
  uploaded_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists practice_sessions_set_updated_at on public.practice_sessions;
create trigger practice_sessions_set_updated_at
before update on public.practice_sessions
for each row execute function public.set_updated_at();

create index if not exists practice_sessions_booking_id_idx on public.practice_sessions (booking_id);
create index if not exists practice_sessions_profile_id_idx on public.practice_sessions (profile_id);

create table if not exists public.analysis_results (
  id uuid primary key default gen_random_uuid(),
  practice_session_id uuid not null references public.practice_sessions(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  analysis_type text not null check (analysis_type in ('batting', 'bowling', 'fielding')),
  overall_score integer not null check (overall_score between 0 and 100),
  title text,
  summary text,
  suggestion text,
  confidence text,
  status text not null default 'ready',
  analyzed_at timestamptz not null default now(),
  raw_payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists analysis_results_set_updated_at on public.analysis_results;
create trigger analysis_results_set_updated_at
before update on public.analysis_results
for each row execute function public.set_updated_at();

create index if not exists analysis_results_session_id_idx on public.analysis_results (practice_session_id);
create index if not exists analysis_results_profile_id_idx on public.analysis_results (profile_id);
create index if not exists analysis_results_type_idx on public.analysis_results (analysis_type);

create table if not exists public.coach_review_requests (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  analysis_result_id uuid references public.analysis_results(id) on delete set null,
  coach_name text,
  coach_contact text,
  message text,
  status text not null default 'requested',
  requested_at timestamptz not null default now(),
  responded_at timestamptz,
  response_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists coach_review_requests_set_updated_at on public.coach_review_requests;
create trigger coach_review_requests_set_updated_at
before update on public.coach_review_requests
for each row execute function public.set_updated_at();

create index if not exists coach_review_requests_profile_id_idx on public.coach_review_requests (profile_id);
create index if not exists coach_review_requests_analysis_id_idx on public.coach_review_requests (analysis_result_id);
create index if not exists coach_review_requests_status_idx on public.coach_review_requests (status);

alter table public.profiles enable row level security;
alter table public.venues enable row level security;
alter table public.bookings enable row level security;
alter table public.practice_sessions enable row level security;
alter table public.analysis_results enable row level security;
alter table public.coach_review_requests enable row level security;

grant usage on schema public to anon, authenticated;
grant select on public.venues to anon, authenticated;

drop policy if exists profiles_select_own on public.profiles;
drop policy if exists profiles_insert_own on public.profiles;
drop policy if exists profiles_update_own on public.profiles;
drop policy if exists venues_select_public on public.venues;
drop policy if exists bookings_select_own on public.bookings;
drop policy if exists bookings_insert_own on public.bookings;
drop policy if exists bookings_update_own on public.bookings;
drop policy if exists practice_sessions_select_own on public.practice_sessions;
drop policy if exists practice_sessions_insert_own on public.practice_sessions;
drop policy if exists practice_sessions_update_own on public.practice_sessions;
drop policy if exists analysis_results_select_own on public.analysis_results;
drop policy if exists analysis_results_insert_own on public.analysis_results;
drop policy if exists analysis_results_update_own on public.analysis_results;
drop policy if exists coach_review_requests_select_own on public.coach_review_requests;
drop policy if exists coach_review_requests_insert_own on public.coach_review_requests;
drop policy if exists coach_review_requests_update_own on public.coach_review_requests;

create policy profiles_select_own
on public.profiles
for select
using (auth.uid() = id);

create policy profiles_insert_own
on public.profiles
for insert
with check (auth.uid() = id);

create policy profiles_update_own
on public.profiles
for update
using (auth.uid() = id)
with check (auth.uid() = id);

create policy venues_select_public
on public.venues
for select
using (true);

create policy bookings_select_own
on public.bookings
for select
using (auth.uid() = profile_id);

create policy bookings_insert_own
on public.bookings
for insert
with check (auth.uid() = profile_id);

create policy bookings_update_own
on public.bookings
for update
using (auth.uid() = profile_id)
with check (auth.uid() = profile_id);

create policy practice_sessions_select_own
on public.practice_sessions
for select
using (auth.uid() = profile_id);

create policy practice_sessions_insert_own
on public.practice_sessions
for insert
with check (auth.uid() = profile_id);

create policy practice_sessions_update_own
on public.practice_sessions
for update
using (auth.uid() = profile_id)
with check (auth.uid() = profile_id);

create policy analysis_results_select_own
on public.analysis_results
for select
using (auth.uid() = profile_id);

create policy analysis_results_insert_own
on public.analysis_results
for insert
with check (auth.uid() = profile_id);

create policy analysis_results_update_own
on public.analysis_results
for update
using (auth.uid() = profile_id)
with check (auth.uid() = profile_id);

create policy coach_review_requests_select_own
on public.coach_review_requests
for select
using (auth.uid() = profile_id);

create policy coach_review_requests_insert_own
on public.coach_review_requests
for insert
with check (auth.uid() = profile_id);

create policy coach_review_requests_update_own
on public.coach_review_requests
for update
using (auth.uid() = profile_id)
with check (auth.uid() = profile_id);

insert into public.venues (
  name,
  slug,
  locality,
  city,
  address,
  price_per_hour,
  rating,
  best_for,
  slot_summary,
  whatsapp_number,
  upi_enabled,
  ai_ready,
  active,
  facilities,
  ai_ready_tags,
  payment_options,
  cover_image_url
)
values
  (
    'PowerPlay Cricket Nets',
    'powerplay-cricket-nets',
    'Baner',
    'Pune',
    'Baner, Pune',
    750,
    4.8,
    'Batting technique analysis',
    'Today, 7:00 PM',
    '91XXXXXXXXXX',
    true,
    true,
    true,
    array['Turf Nets', 'Bowling Machine', 'Phone Mount'],
    array['Phone Mount', 'Side-on Camera Space', 'Good Lighting'],
    array['UPI', 'Pay at Venue'],
    '/stadium-action-2.jpeg'
  ),
  (
    'Elite Cricket Academy',
    'elite-cricket-academy',
    'Hinjewadi',
    'Pune',
    'Hinjewadi, Pune',
    1100,
    4.9,
    'Bowling action review',
    'Tomorrow, 6:00 AM',
    '91XXXXXXXXXX',
    true,
    true,
    true,
    array['Coach Available', 'Indoor Nets', 'Video Setup'],
    array['Indoor Lighting', 'Coach Available', 'Video Setup'],
    array['UPI', 'Pay at Venue'],
    '/stadium-stadium-1.jpeg'
  ),
  (
    'StrikeZone Practice Arena',
    'strikezone-practice-arena',
    'Kharadi',
    'Pune',
    'Kharadi, Pune',
    650,
    4.6,
    'Practice session analysis',
    'Today, 9:00 PM',
    '91XXXXXXXXXX',
    true,
    true,
    true,
    array['Floodlights', 'Open Nets', 'Group Practice'],
    array['Floodlights', 'Open Net Camera Space', 'Good Lighting'],
    array['UPI', 'Pay at Venue'],
    '/stadium-aerial.jpeg'
  ),
  (
    'CricMotion Turf Lounge',
    'cricmotion-turf-lounge',
    'Wakad',
    'Pune',
    'Wakad, Pune',
    850,
    4.7,
    'AI-ready batting practice',
    'Tonight, 8:30 PM',
    '91XXXXXXXXXX',
    true,
    true,
    true,
    array['Glass Nets', 'Soft Turf', 'Tripod-Friendly'],
    array['Tripod-Friendly', 'Even Lighting', 'Private Clip Upload'],
    array['UPI', 'Pay at Venue'],
    '/stadium-action-1.jpeg'
  )
on conflict (slug) do update
set
  name = excluded.name,
  locality = excluded.locality,
  city = excluded.city,
  address = excluded.address,
  price_per_hour = excluded.price_per_hour,
  rating = excluded.rating,
  best_for = excluded.best_for,
  slot_summary = excluded.slot_summary,
  whatsapp_number = excluded.whatsapp_number,
  upi_enabled = excluded.upi_enabled,
  ai_ready = excluded.ai_ready,
  active = excluded.active,
  facilities = excluded.facilities,
  ai_ready_tags = excluded.ai_ready_tags,
  payment_options = excluded.payment_options,
  cover_image_url = excluded.cover_image_url,
  updated_at = now();
