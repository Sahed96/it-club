-- SIT Foundation — Inventive Technology (IT) Club
-- Supabase schema (run in the Supabase SQL editor when the project is created).
-- Free plan notes: 500 MB database, 1 GB storage, 2 active projects.
-- Photos go to Storage bucket 'application-files'; the table stores paths only.
-- RLS: public insert only (applicants submit the form), admin reads/updates
-- via Supabase Auth (service role / admin policy). Tighten policies before
-- going live; do NOT enable public read on this table.

create table if not exists public.applications (
  id text primary key,                       -- e.g. ITC-2026-1234
  name text not null,
  father text not null,
  mother text not null,
  gender text not null,
  subject text not null,
  school text,
  address text not null,
  nid text not null,
  mobile text not null,
  email text not null,
  pay_method text not null,                  -- বিকাশ / নগদ
  sender_mobile text not null,
  trx_id text not null,
  photo_path text,
  stamp_photo_path text,
  nid_photo_path text,
  parent_nid_photo_path text,
  guardian_sign_path text,
  status text not null default 'pending'
    check (status in ('pending', 'verifying', 'approved', 'rejected')),
  payment_status text not null default 'অযাচাইকৃত',
  member_no text,
  created_at timestamptz not null default now()
);

create index if not exists applications_mobile_idx on public.applications (mobile);
create index if not exists applications_status_idx on public.applications (status);
create index if not exists applications_created_idx on public.applications (created_at desc);

alter table public.applications enable row level security;

-- Applicants (anonymous) may insert a new application, nothing else.
create policy "applicants can insert"
  on public.applications for insert
  to anon
  with check (true);

-- Admins (authenticated) can read and update. Restrict further by tying the
-- admin to a Supabase Auth user (e.g. auth.email() in an admins table).
create policy "admins can read"
  on public.applications for select
  to authenticated
  using (true);

create policy "admins can update"
  on public.applications for update
  to authenticated
  using (true)
  with check (true);

-- Storage bucket for application photos/documents (create in Dashboard >
-- Storage, or via SQL below if the storage schema is available).
-- Bucket: application-files (private). Upload path pattern:
--   <application-id>/photo.jpg, <application-id>/nid.jpg, ...
-- Admins download via signed URLs; never make this bucket public.
--
-- insert into storage.buckets (id, name, public)
-- values ('application-files', 'application-files', false);
