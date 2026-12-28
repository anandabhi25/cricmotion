-- CricMotion Supabase starter schema
-- Paste this into the Supabase SQL editor or run it as a migration.

create extension if not exists pgcrypto;

-- Updated-at helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1) Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  phone text,
  email text,
  city text default 'Pune',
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

create trigger set_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

-- 2) Venues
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
  cover_image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger set_venues_updated_at
before update on public.venues
for each row execute function public.set_updated_at();

create index if not exists venues_city_locality_idx on public.venues (city, locality);
create index if not exists venues_active_idx on public.venues (active);

-- 3) Bookings
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  venue_id uuid not null references public.venues(id) on delete restrict,
  booking_date date not null,
  start_time time not null,
  end_time time,
  price numeric(10,2) not null default 0,
  status text not null default 'pending',
  payment_status text not null default 'unpaid',
  whatsapp_confirmation_sent boolean not null default false,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger set_bookings_updated_at
before update on public.bookings
for each row execute function public.set_updated_at();

create index if not exists bookings_profile_id_idx on public.bookings (profile_id);
create index if not exists bookings_venue_id_idx on public.bookings (venue_id);
create index if not exists bookings_status_idx on public.bookings (status);

-- 4) Practice sessions
create table if not exists public.practice_sessions (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  session_type text not null default 'batting',
  clip_url text,
  clip_thumbnail_url text,
  clip_duration_seconds integer,
  capture_method text,
  captured_at timestamptz,
  uploaded_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger set_practice_sessions_updated_at
before update on public.practice_sessions
for each row execute function public.set_updated_at();

create index if not exists practice_sessions_booking_id_idx on public.practice_sessions (booking_id);
create index if not exists practice_sessions_profile_id_idx on public.practice_sessions (profile_id);

-- 5) Analysis results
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

create trigger set_analysis_results_updated_at
before update on public.analysis_results
for each row execute function public.set_updated_at();

create index if not exists analysis_results_session_id_idx on public.analysis_results (practice_session_id);
create index if not exists analysis_results_profile_id_idx on public.analysis_results (profile_id);
create index if not exists analysis_results_type_idx on public.analysis_results (analysis_type);

-- 6) Coach review requests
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

create trigger set_coach_review_requests_updated_at
before update on public.coach_review_requests
for each row execute function public.set_updated_at();

create index if not exists coach_review_requests_profile_id_idx on public.coach_review_requests (profile_id);
create index if not exists coach_review_requests_analysis_id_idx on public.coach_review_requests (analysis_result_id);
create index if not exists coach_review_requests_status_idx on public.coach_review_requests (status);

-- Row Level Security
alter table public.profiles enable row level security;
alter table public.venues enable row level security;
alter table public.bookings enable row level security;
alter table public.practice_sessions enable row level security;
alter table public.analysis_results enable row level security;
alter table public.coach_review_requests enable row level security;

grant usage on schema public to anon, authenticated;
grant select on public.venues to anon, authenticated;

-- Profiles: only the owner can read/write their own profile
create policy "profiles_select_own"
on public.profiles
for select
using (auth.uid() = id);

create policy "profiles_insert_own"
on public.profiles
for insert
with check (auth.uid() = id);

create policy "profiles_update_own"
on public.profiles
for update
using (auth.uid() = id)
with check (auth.uid() = id);

-- Venues: public read, admin-managed writes later
create policy "venues_select_public"
on public.venues
for select
using (true);

-- Bookings: users can manage only their bookings
create policy "bookings_select_own"
on public.bookings
for select
using (auth.uid() = profile_id);

create policy "bookings_insert_own"
on public.bookings
for insert
with check (auth.uid() = profile_id);

create policy "bookings_update_own"
on public.bookings
for update
using (auth.uid() = profile_id)
with check (auth.uid() = profile_id);

-- Practice sessions: owner-only
create policy "practice_sessions_select_own"
on public.practice_sessions
for select
using (auth.uid() = profile_id);

create policy "practice_sessions_insert_own"
on public.practice_sessions
for insert
with check (auth.uid() = profile_id);

create policy "practice_sessions_update_own"
on public.practice_sessions
for update
using (auth.uid() = profile_id)
with check (auth.uid() = profile_id);

-- Analysis results: owner-only
create policy "analysis_results_select_own"
on public.analysis_results
for select
using (auth.uid() = profile_id);

create policy "analysis_results_insert_own"
on public.analysis_results
for insert
with check (auth.uid() = profile_id);

create policy "analysis_results_update_own"
on public.analysis_results
for update
using (auth.uid() = profile_id)
with check (auth.uid() = profile_id);

-- Coach review requests: owner-only
create policy "coach_review_requests_select_own"
on public.coach_review_requests
for select
using (auth.uid() = profile_id);

create policy "coach_review_requests_insert_own"
on public.coach_review_requests
for insert
with check (auth.uid() = profile_id);

create policy "coach_review_requests_update_own"
on public.coach_review_requests
for update
using (auth.uid() = profile_id)
with check (auth.uid() = profile_id);
