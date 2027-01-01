-- Public bucket for doctor profile photos on the website

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'doctor-photos',
  'doctor-photos',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Public read
drop policy if exists "Public read doctor photos" on storage.objects;
create policy "Public read doctor photos" on storage.objects
  for select using (bucket_id = 'doctor-photos');

-- Service role / admin uploads go through the API with the service key.
-- Keep authenticated clinic roles able to manage objects if needed.
drop policy if exists "Clinic manage doctor photos" on storage.objects;
create policy "Clinic manage doctor photos" on storage.objects
  for all using (
    bucket_id = 'doctor-photos'
    and public.current_role() in ('admin', 'staff', 'doctor')
  )
  with check (
    bucket_id = 'doctor-photos'
    and public.current_role() in ('admin', 'staff', 'doctor')
  );
