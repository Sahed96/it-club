-- SIT Foundation — Inventive Technology (IT) Club
-- Supabase schema: applications, admins, RLS, realtime, private photo storage.
-- Run once in the Supabase SQL editor of the "it-club" project.
-- Free plan: 500 MB database, 1 GB storage. Photos live in the private
-- 'application-files' bucket; the table stores paths only, never base64.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- admins
-- Allowlist of admin emails. Handover = change the rows here, no code change.
create table if not exists public.admins (
  email text primary key,
  created_at timestamptz not null default now()
);

insert into public.admins (email) values ('s.khan180298@gmail.com')
on conflict (email) do nothing;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins a
    where lower(a.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

alter table public.admins enable row level security;

drop policy if exists "admins can read admin list" on public.admins;
create policy "admins can read admin list"
  on public.admins for select
  to authenticated
  using (public.is_admin());
-- No insert/update/delete policies: the allowlist is managed from the
-- Supabase dashboard / SQL editor only.

-- ----------------------------------------------------------- applications
create table if not exists public.applications (
  id text primary key check (id ~ '^ITC-[0-9]{4}-[A-Z0-9-]+$'),
  user_id uuid references auth.users (id) on delete set null,
  name text not null,
  father text not null default '',
  mother text not null default '',
  gender text not null default '',
  subject text not null,
  school text not null default '',
  address text not null default '',
  nid text not null default '',
  mobile text not null,
  email text not null default '',
  pay_method text not null default '',
  sender_mobile text not null default '',
  trx_id text not null default '',
  photo_path text,
  stamp_photo_path text,
  nid_photo_path text,
  parent_nid_photo_path text,
  guardian_sign_path text,
  status text not null default 'pending'
    check (status in ('pending', 'verifying', 'approved', 'rejected')),
  payment_status text not null default 'unverified'
    check (payment_status in ('unverified', 'verifying', 'verified', 'rejected')),
  member_no text,
  cancel_requested boolean not null default false,
  cancel_requested_at timestamptz,
  manual boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- One live application per mobile number and per account; a TrxID can be
-- used once ever. Rejected applications free the mobile/account to reapply.
create unique index if not exists applications_mobile_live_uidx
  on public.applications (mobile)
  where status <> 'rejected' and mobile <> '';
create unique index if not exists applications_trx_uidx
  on public.applications (trx_id)
  where trx_id <> '';
create unique index if not exists applications_user_live_uidx
  on public.applications (user_id)
  where status <> 'rejected' and user_id is not null;
create unique index if not exists applications_member_no_uidx
  on public.applications (member_no)
  where member_no is not null and member_no <> '';

create index if not exists applications_status_idx
  on public.applications (status);
create index if not exists applications_created_idx
  on public.applications (created_at desc);
create index if not exists applications_email_idx
  on public.applications (lower(email));

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists applications_touch_updated_at on public.applications;
create trigger applications_touch_updated_at
  before update on public.applications
  for each row execute function public.touch_updated_at();

-- Applicants may only flip their own cancel request; every other field is
-- admin-only. Enforced here so a crafted API call cannot self-approve.
create or replace function public.guard_application_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.is_admin() then
    return new;
  end if;
  if new.id is distinct from old.id
     or new.user_id is distinct from old.user_id
     or new.name is distinct from old.name
     or new.father is distinct from old.father
     or new.mother is distinct from old.mother
     or new.gender is distinct from old.gender
     or new.subject is distinct from old.subject
     or new.school is distinct from old.school
     or new.address is distinct from old.address
     or new.nid is distinct from old.nid
     or new.mobile is distinct from old.mobile
     or new.email is distinct from old.email
     or new.pay_method is distinct from old.pay_method
     or new.sender_mobile is distinct from old.sender_mobile
     or new.trx_id is distinct from old.trx_id
     or new.photo_path is distinct from old.photo_path
     or new.stamp_photo_path is distinct from old.stamp_photo_path
     or new.nid_photo_path is distinct from old.nid_photo_path
     or new.parent_nid_photo_path is distinct from old.parent_nid_photo_path
     or new.guardian_sign_path is distinct from old.guardian_sign_path
     or new.status is distinct from old.status
     or new.payment_status is distinct from old.payment_status
     or new.member_no is distinct from old.member_no
     or new.manual is distinct from old.manual
     or new.created_at is distinct from old.created_at then
    raise exception 'Only the cancel request can be changed by the applicant';
  end if;
  return new;
end;
$$;

drop trigger if exists applications_guard_update on public.applications;
create trigger applications_guard_update
  before update on public.applications
  for each row execute function public.guard_application_update();

alter table public.applications enable row level security;

drop policy if exists "admins and owners can read" on public.applications;
create policy "admins and owners can read"
  on public.applications for select
  to authenticated
  using (public.is_admin() or user_id = auth.uid());

drop policy if exists "applicants insert own pending application" on public.applications;
create policy "applicants insert own pending application"
  on public.applications for insert
  to authenticated
  with check (
    public.is_admin()
    or (
      user_id = auth.uid()
      and status = 'pending'
      and payment_status = 'unverified'
      and coalesce(member_no, '') = ''
      and manual = false
      and cancel_requested = false
    )
  );

drop policy if exists "admins and owners can update" on public.applications;
create policy "admins and owners can update"
  on public.applications for update
  to authenticated
  using (public.is_admin() or user_id = auth.uid())
  with check (public.is_admin() or user_id = auth.uid());

drop policy if exists "admins can delete" on public.applications;
create policy "admins can delete"
  on public.applications for delete
  to authenticated
  using (public.is_admin());

-- ------------------------------------------------------------- public RPCs
-- Status lookup without an account: application ID + mobile number must
-- both match; returns status fields only, no personal documents.
create or replace function public.get_application_status(p_id text, p_mobile text)
returns table (
  id text,
  name text,
  subject text,
  status text,
  payment_status text,
  member_no text,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  select a.id, a.name, a.subject, a.status, a.payment_status, a.member_no, a.created_at
  from public.applications a
  where a.id = upper(trim(p_id))
    and regexp_replace(a.mobile, '\D', '', 'g') = regexp_replace(p_mobile, '\D', '', 'g')
  limit 1;
$$;

revoke all on function public.get_application_status(text, text) from public;
grant execute on function public.get_application_status(text, text) to anon, authenticated;

-- Home-page counters without exposing any application rows.
create or replace function public.get_public_counts()
returns table (members bigint, applications bigint)
language sql
stable
security definer
set search_path = public
as $$
  select
    count(*) filter (where status = 'approved' and coalesce(member_no, '') <> ''),
    count(*)
  from public.applications;
$$;

revoke all on function public.get_public_counts() from public;
grant execute on function public.get_public_counts() to anon, authenticated;

-- ------------------------------------------------------- member numbering
create sequence if not exists public.member_no_seq start with 1001;

create or replace function public.approve_application(p_id text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_member_no text;
begin
  if not public.is_admin() then
    raise exception 'Admin only';
  end if;
  select member_no into v_member_no
  from public.applications where id = p_id for update;
  if not found then
    raise exception 'Application not found';
  end if;
  if coalesce(v_member_no, '') = '' then
    v_member_no = 'ITC-M-' || nextval('public.member_no_seq')::text;
  end if;
  update public.applications
     set status = 'approved',
         payment_status = 'verified',
         member_no = v_member_no,
         cancel_requested = false
   where id = p_id;
  return v_member_no;
end;
$$;

revoke all on function public.approve_application(text) from public;
grant execute on function public.approve_application(text) to authenticated;

-- ---------------------------------------------------------------- storage
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'application-files',
  'application-files',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Upload path pattern: <user_id>/<application_id>/<file>.jpg
drop policy if exists "owners upload own files" on storage.objects;
create policy "owners upload own files"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'application-files'
    and (public.is_admin() or (storage.foldername(name))[1] = auth.uid()::text)
  );

drop policy if exists "admins and owners read files" on storage.objects;
create policy "admins and owners read files"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'application-files'
    and (public.is_admin() or (storage.foldername(name))[1] = auth.uid()::text)
  );

drop policy if exists "admins and owners update files" on storage.objects;
create policy "admins and owners update files"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'application-files'
    and (public.is_admin() or (storage.foldername(name))[1] = auth.uid()::text)
  )
  with check (
    bucket_id = 'application-files'
    and (public.is_admin() or (storage.foldername(name))[1] = auth.uid()::text)
  );

drop policy if exists "admins and owners delete files" on storage.objects;
create policy "admins and owners delete files"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'application-files'
    and (public.is_admin() or (storage.foldername(name))[1] = auth.uid()::text)
  );

-- --------------------------------------------------------------- realtime
do $$
begin
  alter publication supabase_realtime add table public.applications;
exception
  when duplicate_object then null;
end;
$$;
