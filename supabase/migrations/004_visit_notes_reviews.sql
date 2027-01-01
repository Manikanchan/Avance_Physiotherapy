-- Doctor/staff clinical reviews for patients (visit_notes write path)

alter table public.visit_notes
  alter column patient_id drop not null;

alter table public.visit_notes
  add column if not exists patient_email text,
  add column if not exists patient_name text;

create index if not exists visit_notes_patient_email_idx
  on public.visit_notes (lower(patient_email));

create index if not exists visit_notes_patient_id_idx
  on public.visit_notes (patient_id);

create index if not exists visit_notes_appointment_id_idx
  on public.visit_notes (appointment_id);

-- Clinic roles can create and update reviews
drop policy if exists "Clinic insert visit notes" on public.visit_notes;
create policy "Clinic insert visit notes" on public.visit_notes
  for insert with check (
    public.current_role() in ('admin', 'staff', 'doctor')
  );

drop policy if exists "Clinic update visit notes" on public.visit_notes;
create policy "Clinic update visit notes" on public.visit_notes
  for update using (
    public.current_role() in ('admin', 'staff', 'doctor')
  );

-- Patients can read notes linked to their profile or booking email
drop policy if exists "Visit notes access" on public.visit_notes;
create policy "Visit notes access" on public.visit_notes
  for select using (
    patient_id = auth.uid()
    or public.current_role() in ('admin', 'staff', 'doctor')
    or (
      patient_email is not null
      and lower(patient_email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    )
  );
