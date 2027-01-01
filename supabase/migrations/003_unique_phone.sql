-- Prevent two patient profiles sharing the same mobile (last 10 digits).

create or replace function public.phone_digits(p text)
returns text
language sql
immutable
as $$
  select nullif(right(regexp_replace(coalesce(p, ''), '\D', '', 'g'), 10), '');
$$;

create unique index if not exists profiles_phone_digits_uidx
  on public.profiles (public.phone_digits(phone))
  where public.phone_digits(phone) is not null
    and length(public.phone_digits(phone)) = 10;

create or replace function public.is_phone_registered(p text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where public.phone_digits(phone) = public.phone_digits(p)
      and public.phone_digits(p) is not null
      and length(public.phone_digits(p)) = 10
  );
$$;

grant execute on function public.is_phone_registered(text) to anon, authenticated, service_role;
