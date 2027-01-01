-- Avance Physiotherapy — full schema for Phases 1–3 (Supabase Free)
-- Run in Supabase SQL editor after creating a free project.

create extension if not exists "pgcrypto";

create type public.user_role as enum ('admin', 'staff', 'doctor', 'patient');
create type public.appointment_status as enum (
  'pending', 'confirmed', 'completed', 'cancelled', 'no_show'
);
create type public.notification_channel as enum ('email', 'whatsapp_manual');
create type public.notification_status as enum ('pending', 'sent', 'failed', 'skipped');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.user_role not null default 'patient',
  full_name text,
  phone text,
  avatar_url text,
  created_at timestamptz not null default now()
);

create table public.doctors (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles (id) on delete set null,
  name text not null,
  title text,
  specialties text[] not null default '{}',
  bio text,
  photo_url text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  duration_min int not null check (duration_min > 0),
  description text,
  price_inr int not null default 0,
  active boolean not null default true
);

create table public.doctor_availability (
  id uuid primary key default gen_random_uuid(),
  doctor_id uuid not null references public.doctors (id) on delete cascade,
  weekday int not null check (weekday between 0 and 6),
  start_time time not null,
  end_time time not null
);

create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid references public.profiles (id) on delete set null,
  doctor_id uuid not null references public.doctors (id),
  service_id uuid not null references public.services (id),
  patient_name text not null,
  patient_email text not null,
  patient_phone text not null,
  starts_at timestamptz not null,
  status public.appointment_status not null default 'pending',
  notes text,
  created_at timestamptz not null default now()
);

create table public.visit_notes (
  id uuid primary key default gen_random_uuid(),
  appointment_id uuid references public.appointments (id) on delete cascade,
  patient_id uuid not null references public.profiles (id) on delete cascade,
  author_id uuid references public.profiles (id),
  summary text not null,
  created_at timestamptz not null default now()
);

create table public.exercises (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  instructions text,
  file_path text,
  created_by uuid references public.profiles (id),
  created_at timestamptz not null default now()
);

create table public.exercise_assignments (
  id uuid primary key default gen_random_uuid(),
  exercise_id uuid not null references public.exercises (id) on delete cascade,
  patient_id uuid not null references public.profiles (id) on delete cascade,
  assigned_by uuid references public.profiles (id),
  assigned_at timestamptz not null default now()
);

create table public.form_templates (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('intake', 'consent')),
  title text not null,
  schema_json jsonb not null default '{}',
  active boolean not null default true
);

create table public.form_submissions (
  id uuid primary key default gen_random_uuid(),
  template_id uuid not null references public.form_templates (id),
  patient_id uuid not null references public.profiles (id) on delete cascade,
  answers jsonb not null default '{}',
  signed_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.treatment_plans (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.profiles (id) on delete cascade,
  doctor_id uuid references public.doctors (id),
  title text not null,
  goals text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.progress_photos (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.profiles (id) on delete cascade,
  storage_path text not null,
  caption text,
  taken_at date,
  created_at timestamptz not null default now()
);

create table public.waitlist_entries (
  id uuid primary key default gen_random_uuid(),
  patient_name text not null,
  phone text not null,
  email text,
  preferred_doctor_id uuid references public.doctors (id),
  service_id uuid references public.services (id),
  preferred_date date,
  created_at timestamptz not null default now(),
  notified_at timestamptz
);

create table public.notification_jobs (
  id uuid primary key default gen_random_uuid(),
  appointment_id uuid references public.appointments (id) on delete cascade,
  channel public.notification_channel not null default 'email',
  send_at timestamptz not null,
  status public.notification_status not null default 'pending',
  payload jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create table public.packages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  total_sessions int not null check (total_sessions > 0),
  price_inr int not null default 0,
  active boolean not null default true
);

create table public.patient_packages (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.profiles (id) on delete cascade,
  package_id uuid not null references public.packages (id),
  remaining_sessions int not null,
  purchased_at timestamptz not null default now()
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid references public.profiles (id),
  appointment_id uuid references public.appointments (id),
  patient_package_id uuid references public.patient_packages (id),
  amount_inr int not null,
  provider text default 'razorpay',
  provider_payment_id text,
  status text not null default 'created',
  created_at timestamptz not null default now()
);

create table public.clinic_settings (
  id int primary key default 1 check (id = 1),
  whatsapp text,
  email text,
  address text,
  timezone text not null default 'Asia/Kolkata',
  booking_requires_confirmation boolean not null default true,
  pay_at_clinic_default boolean not null default true
);

-- Seed doctor + services
insert into public.doctors (name, title, specialties, bio, active)
values (
  'Dr Aarti Thakur',
  'Lead Physiotherapist',
  array['MSK', 'Sports', 'Women''s health', 'Post-op rehab'],
  'Dr Aarti Thakur leads Avance with a patient-first approach—precise assessment, clear plans, and movement that lasts beyond the clinic.',
  true
);

insert into public.services (name, duration_min, description, price_inr) values
  ('Initial Assessment', 45, 'Full evaluation, diagnosis discussion, and recovery roadmap.', 800),
  ('Physiotherapy Session', 40, 'Hands-on therapy, exercise progression, and pain management.', 600),
  ('Sports Rehab', 45, 'Return-to-sport protocols for athletes and active adults.', 900),
  ('Neuro / Geriatric Care', 45, 'Balance, mobility, and neurological recovery support.', 700);

insert into public.clinic_settings (whatsapp, email, address)
values (
  '919971337916',
  'avancephysiotherapy@gmail.com',
  'Devarachikannahalli, Bengaluru - 560076'
);

-- RLS helpers
create or replace function public.current_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

alter table public.profiles enable row level security;
alter table public.doctors enable row level security;
alter table public.services enable row level security;
alter table public.appointments enable row level security;
alter table public.visit_notes enable row level security;
alter table public.exercises enable row level security;
alter table public.exercise_assignments enable row level security;
alter table public.form_templates enable row level security;
alter table public.form_submissions enable row level security;
alter table public.treatment_plans enable row level security;
alter table public.progress_photos enable row level security;
alter table public.waitlist_entries enable row level security;
alter table public.notification_jobs enable row level security;
alter table public.packages enable row level security;
alter table public.patient_packages enable row level security;
alter table public.payments enable row level security;
alter table public.clinic_settings enable row level security;
alter table public.doctor_availability enable row level security;

-- Public read for marketing
create policy "Public read active doctors" on public.doctors
  for select using (active = true);
create policy "Public read active services" on public.services
  for select using (active = true);
create policy "Public read clinic settings" on public.clinic_settings
  for select using (true);

-- Profiles
create policy "Users read own profile" on public.profiles
  for select using (auth.uid() = id or public.current_role() in ('admin', 'staff', 'doctor'));
create policy "Users update own profile" on public.profiles
  for update using (auth.uid() = id);

-- Appointments
create policy "Patients see own appointments" on public.appointments
  for select using (
    patient_id = auth.uid()
    or public.current_role() in ('admin', 'staff', 'doctor')
  );
create policy "Anyone authenticated can request booking" on public.appointments
  for insert with check (true);
create policy "Staff manage appointments" on public.appointments
  for update using (public.current_role() in ('admin', 'staff', 'doctor'));

-- Visit notes / exercises / plans / photos: patient own + clinic staff
create policy "Visit notes access" on public.visit_notes
  for select using (
    patient_id = auth.uid() or public.current_role() in ('admin', 'staff', 'doctor')
  );
create policy "Exercise assignments access" on public.exercise_assignments
  for select using (
    patient_id = auth.uid() or public.current_role() in ('admin', 'staff', 'doctor')
  );
create policy "Treatment plans access" on public.treatment_plans
  for select using (
    patient_id = auth.uid() or public.current_role() in ('admin', 'staff', 'doctor')
  );
create policy "Progress photos private" on public.progress_photos
  for select using (
    patient_id = auth.uid() or public.current_role() in ('admin', 'staff', 'doctor')
  );

create policy "Staff waitlist" on public.waitlist_entries
  for all using (public.current_role() in ('admin', 'staff'));

create policy "Admin all doctors" on public.doctors
  for all using (public.current_role() = 'admin');
create policy "Admin all services" on public.services
  for all using (public.current_role() = 'admin');

-- Storage buckets (create in dashboard too): exercises, progress-photos (private)
