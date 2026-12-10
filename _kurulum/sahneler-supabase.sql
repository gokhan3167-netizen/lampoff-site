-- LampOff sahne çizimleri kütüphanesi: Supabase şeması
-- Supabase panelinde SQL Editor'e yapıştırıp bir kez çalıştırın.
-- Güvenlik tamamen aşağıdaki RLS kurallarına dayanır; anon anahtar sitede açıkta durur.

create extension if not exists pgcrypto;

-- ---------- Yöneticiler ----------
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.admins enable row level security;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
grant execute on function public.is_admin() to anon, authenticated;

create policy admins_self_read on public.admins for select to authenticated
  using (user_id = auth.uid());

-- İstekten IP adresini alır (5651 trafik kaydı için).
create or replace function public.request_ip() returns text
language sql stable as $$
  select nullif(trim(split_part(coalesce(
    current_setting('request.headers', true)::json->>'cf-connecting-ip',
    current_setting('request.headers', true)::json->>'x-forwarded-for',
    current_setting('request.headers', true)::json->>'x-real-ip', ''), ',', 1)), '');
$$;

create or replace function public.request_ua() returns text
language sql stable as $$
  select left(current_setting('request.headers', true)::json->>'user-agent', 400);
$$;

-- ---------- Sahneler (herkese açık alanlar) ----------
create table if not exists public.venues (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,80}$'),
  name text not null check (char_length(name) between 2 and 120),
  city text not null check (char_length(city) between 1 and 80),
  country text not null default 'TR' check (country ~ '^[A-Z]{2}$'),
  venue_type text not null default 'other'
    check (venue_type in ('theatre','concert','club','outdoor','multi','tv','other')),
  stage_width_m numeric(6,2) check (stage_width_m is null or stage_width_m between 0 and 500),
  stage_depth_m numeric(6,2) check (stage_depth_m is null or stage_depth_m between 0 and 500),
  stage_height_m numeric(6,2) check (stage_height_m is null or stage_height_m between 0 and 200),
  rigging text check (char_length(rigging) <= 2000),
  power text check (char_length(power) <= 1000),
  lighting_inventory text check (char_length(lighting_inventory) <= 4000),
  notes text check (char_length(notes) <= 4000),
  contact_email text check (contact_email is null or contact_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  website text check (website is null or website ~* '^https?://'),
  prepared_by_lampoff boolean not null default false,
  authority_confirmed boolean not null check (authority_confirmed),
  license_accepted boolean not null check (license_accepted),
  status text not null default 'pending'
    check (status in ('pending','approved','rejected','removed')),
  status_reason text check (char_length(status_reason) <= 1000),
  created_at timestamptz not null default now(),
  approved_at timestamptz,
  updated_at timestamptz not null default now()
);
create index if not exists venues_status_idx on public.venues(status, city);
alter table public.venues enable row level security;

-- ---------- Yükleyen bilgisi (yalnız yönetici görür) ----------
create table if not exists public.venue_private (
  venue_id uuid primary key references public.venues(id) on delete cascade
    deferrable initially deferred,
  submitter uuid not null,
  submitter_email text,
  submit_ip text,
  submit_ua text,
  created_at timestamptz not null default now()
);
alter table public.venue_private enable row level security;
create policy venue_private_admin on public.venue_private for select to authenticated
  using (public.is_admin());

create or replace function public.owns_pending_venue(vid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.venue_private p join public.venues v on v.id = p.venue_id
    where p.venue_id = vid and p.submitter = auth.uid() and v.status = 'pending');
$$;
create or replace function public.owns_venue(vid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.venue_private where venue_id = vid and submitter = auth.uid());
$$;
grant execute on function public.owns_pending_venue(uuid), public.owns_venue(uuid) to anon, authenticated;

create or replace function public.venues_before_insert() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'giris gerekli'; end if;
  if not public.is_admin() then
    new.status := 'pending';
    new.status_reason := null;
    new.approved_at := null;
    new.prepared_by_lampoff := false;
    if (select count(*) from public.venue_private p join public.venues v on v.id = p.venue_id
        where p.submitter = auth.uid() and v.status = 'pending') >= 5 then
      raise exception 'Onay bekleyen en fazla 5 sahne olabilir';
    end if;
  end if;
  new.created_at := now();
  -- Yükleyen kaydı (5651 trafik bilgisi). FK ertelenmiş olduğu için satırdan önce yazılabilir.
  insert into public.venue_private(venue_id, submitter, submitter_email, submit_ip, submit_ua)
  values (new.id, auth.uid(), auth.jwt()->>'email', public.request_ip(), public.request_ua());
  return new;
end $$;
drop trigger if exists venues_bi on public.venues;
create trigger venues_bi before insert on public.venues
  for each row execute function public.venues_before_insert();

create or replace function public.venues_before_update() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  if new.status = 'approved' and old.status <> 'approved' then new.approved_at := now(); end if;
  return new;
end $$;
drop trigger if exists venues_bu on public.venues;
create trigger venues_bu before update on public.venues
  for each row execute function public.venues_before_update();

create policy venues_read on public.venues for select to anon, authenticated
  using (status = 'approved' or public.is_admin() or public.owns_venue(id));
create policy venues_insert on public.venues for insert to authenticated
  with check (status = 'pending' or public.is_admin());
create policy venues_admin_update on public.venues for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy venues_admin_delete on public.venues for delete to authenticated
  using (public.is_admin());

-- ---------- Dosyalar ----------
create table if not exists public.venue_files (
  id uuid primary key default gen_random_uuid(),
  venue_id uuid not null references public.venues(id) on delete cascade,
  path text not null unique,
  kind text not null check (kind in ('plan','rider','cad','mvr','model3d','photo','other')),
  title text check (char_length(title) <= 120),
  size_bytes bigint check (size_bytes between 1 and 52428800),
  created_at timestamptz not null default now()
);
alter table public.venue_files enable row level security;
create policy venue_files_read on public.venue_files for select to anon, authenticated
  using (exists (select 1 from public.venues v where v.id = venue_id and v.status = 'approved')
         or public.is_admin() or public.owns_venue(venue_id));
create policy venue_files_insert on public.venue_files for insert to authenticated
  with check ((public.owns_pending_venue(venue_id) or public.is_admin())
              and path like venue_id::text || '/%');
create policy venue_files_admin_delete on public.venue_files for delete to authenticated
  using (public.is_admin());

-- ---------- Bildirimler (hatalı / izinsiz içerik) ----------
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  venue_id uuid references public.venues(id) on delete set null,
  reason text not null check (reason in ('copyright','wrong','personal','security','other')),
  message text not null check (char_length(message) between 5 and 4000),
  reporter_email text check (reporter_email is null or reporter_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  reporter_ip text,
  created_at timestamptz not null default now(),
  handled_at timestamptz,
  handled_note text
);
alter table public.reports enable row level security;

-- ---------- "Çizimimizi LampOff hazırlasın" talepleri ----------
create table if not exists public.drawing_requests (
  id uuid primary key default gen_random_uuid(),
  venue_name text not null check (char_length(venue_name) between 2 and 120),
  city text not null check (char_length(city) between 1 and 80),
  country text not null default 'TR' check (country ~ '^[A-Z]{2}$'),
  contact_name text not null check (char_length(contact_name) between 2 and 120),
  contact_email text not null check (contact_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  contact_phone text check (char_length(contact_phone) <= 40),
  what_needed text not null check (char_length(what_needed) between 5 and 4000),
  has_existing_drawings boolean not null default false,
  consent boolean not null check (consent),
  requester_ip text,
  created_at timestamptz not null default now(),
  status text not null default 'new' check (status in ('new','contacted','in_progress','done','declined')),
  admin_note text
);
alter table public.drawing_requests enable row level security;

create or replace function public.fill_request_ip() returns trigger
language plpgsql as $$
begin
  if tg_table_name = 'reports' then
    new.reporter_ip := public.request_ip(); new.handled_at := null; new.handled_note := null;
  else
    new.requester_ip := public.request_ip(); new.status := 'new'; new.admin_note := null;
  end if;
  new.created_at := now();
  return new;
end $$;
drop trigger if exists reports_bi on public.reports;
create trigger reports_bi before insert on public.reports
  for each row execute function public.fill_request_ip();
drop trigger if exists drawing_requests_bi on public.drawing_requests;
create trigger drawing_requests_bi before insert on public.drawing_requests
  for each row execute function public.fill_request_ip();

create policy reports_insert on public.reports for insert to anon, authenticated with check (true);
create policy reports_admin on public.reports for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy drawing_requests_insert on public.drawing_requests for insert to anon, authenticated with check (true);
create policy drawing_requests_admin on public.drawing_requests for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------- Dosya deposu ----------
insert into storage.buckets (id, name, public, file_size_limit)
values ('cizimler', 'cizimler', false, 52428800)
on conflict (id) do update set public = false, file_size_limit = 52428800;

create policy cizimler_read on storage.objects for select to anon, authenticated
  using (bucket_id = 'cizimler' and (
    exists (select 1 from public.venues v
            where v.id::text = (storage.foldername(objects.name))[1] and v.status = 'approved')
    or public.is_admin()
    or public.owns_venue(((storage.foldername(objects.name))[1])::uuid)));
create policy cizimler_upload on storage.objects for insert to authenticated
  with check (bucket_id = 'cizimler'
    and (public.owns_pending_venue(((storage.foldername(objects.name))[1])::uuid) or public.is_admin())
    and lower(storage.extension(objects.name)) in ('pdf','dwg','dxf','mvr','glb','jpg','jpeg','png','webp'));
create policy cizimler_admin_delete on storage.objects for delete to authenticated
  using (bucket_id = 'cizimler' and public.is_admin());

-- Kurulumdan sonra kendinizi yönetici yapın (e-postanızı yazın, önce sitede bir kez giriş yapın):
-- insert into public.admins(user_id) select id from auth.users where email = 'SIZIN-EPOSTANIZ';

-- ---------- Saklama süreleri (isteğe bağlı, önerilir) ----------
-- Database > Extensions'tan pg_cron'u açtıktan sonra aşağıdaki bloğun yorumunu kaldırıp çalıştırın.
-- Her ayın 1'inde: 2 yılı geçen trafik kayıtları (reddedilen/kaldırılan sahneler), 1 yılı geçen bildirim ve talepler silinir.
-- select cron.schedule('sahne-temizlik', '0 3 1 * *', $$
--   delete from public.venues where status in ('rejected','removed') and updated_at < now() - interval '2 years';
--   delete from public.reports where created_at < now() - interval '1 year';
--   delete from public.drawing_requests where created_at < now() - interval '1 year' and status in ('done','declined');
-- $$);
