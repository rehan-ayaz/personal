-- Additive migration for the previously empty portfolio application schema.
begin;

create table public.portfolio_content (
  section text primary key check (section ~ '^[a-zA-Z][a-zA-Z0-9]+$'),
  data jsonb not null check (jsonb_typeof(data) in ('object', 'array') and octet_length(data::text) <= 1500000),
  version integer not null default 1 check (version > 0),
  updated_at timestamptz not null default now()
);

create table public.portfolio_inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (char_length(email) <= 254 and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
  project text not null check (char_length(project) between 1 and 120),
  budget text not null check (char_length(budget) between 1 and 120),
  message text not null check (char_length(message) between 1 and 2000),
  status text not null default 'New' check (status in ('New', 'Reviewed', 'Replied', 'Archived')),
  created timestamptz not null default now()
);
create index portfolio_inquiries_created_idx on public.portfolio_inquiries (created desc);
create index portfolio_inquiries_email_created_idx on public.portfolio_inquiries (lower(email), created desc);

create function public.portfolio_is_admin()
returns boolean
language sql stable security invoker set search_path = ''
as $$
  select auth.uid() is not null
    and coalesce(auth.jwt() -> 'app_metadata' ->> 'portfolio_admin', '') = 'true'
$$;
revoke all on function public.portfolio_is_admin() from public, anon, authenticated;
grant execute on function public.portfolio_is_admin() to authenticated;

create function public.portfolio_content_updated()
returns trigger
language plpgsql security invoker set search_path = ''
as $$
begin
  new.version := old.version + 1;
  new.updated_at := now();
  return new;
end;
$$;
revoke all on function public.portfolio_content_updated() from public, anon, authenticated;
create trigger portfolio_content_updated before update on public.portfolio_content
for each row execute function public.portfolio_content_updated();

alter table public.portfolio_content enable row level security;
revoke all on public.portfolio_content from anon, authenticated;
grant select (section, data) on public.portfolio_content to anon;
grant select (section, data, version), update (data) on public.portfolio_content to authenticated;
create policy portfolio_read_published on public.portfolio_content for select to anon, authenticated using (true);
create policy portfolio_edit_content on public.portfolio_content for update to authenticated
  using ((select public.portfolio_is_admin())) with check ((select public.portfolio_is_admin()));

alter table public.portfolio_inquiries enable row level security;
revoke all on public.portfolio_inquiries from anon, authenticated;
grant select, update (status) on public.portfolio_inquiries to authenticated;
create policy portfolio_read_inquiries on public.portfolio_inquiries for select to authenticated
  using ((select public.portfolio_is_admin()));
create policy portfolio_review_inquiries on public.portfolio_inquiries for update to authenticated
  using ((select public.portfolio_is_admin())) with check ((select public.portfolio_is_admin()));

create function public.portfolio_submit_inquiry(inquiry jsonb)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  sender text := btrim(inquiry ->> 'email');
  saved_id uuid;
begin
  if jsonb_typeof(inquiry) <> 'object'
    or jsonb_typeof(inquiry -> 'name') is distinct from 'string'
    or jsonb_typeof(inquiry -> 'email') is distinct from 'string'
    or jsonb_typeof(inquiry -> 'project') is distinct from 'string'
    or jsonb_typeof(inquiry -> 'budget') is distinct from 'string'
    or jsonb_typeof(inquiry -> 'message') is distinct from 'string'
    or octet_length(inquiry::text) > 12000
    or char_length(sender) > 254
    or sender !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    or char_length(btrim(inquiry ->> 'name')) not between 1 and 100
    or char_length(btrim(inquiry ->> 'project')) not between 1 and 120
    or char_length(btrim(inquiry ->> 'budget')) not between 1 and 120
    or char_length(btrim(inquiry ->> 'message')) not between 1 and 2000 then
    raise exception 'Complete all inquiry fields with a valid email address.' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('portfolio-inquiry', 0));
  if (select count(*) from public.portfolio_inquiries where created > now() - interval '1 minute') >= 30
    or (select count(*) from public.portfolio_inquiries where lower(email) = lower(sender) and created > now() - interval '10 minutes') >= 5 then
    raise exception 'Too many inquiries. Try again in a few minutes.' using errcode = 'P0001';
  end if;
  insert into public.portfolio_inquiries (name, email, project, budget, message)
  values (btrim(inquiry ->> 'name'), sender, btrim(inquiry ->> 'project'), btrim(inquiry ->> 'budget'), btrim(inquiry ->> 'message'))
  returning id into saved_id;
  return saved_id;
end;
$$;
revoke all on function public.portfolio_submit_inquiry(jsonb) from public, anon, authenticated;
grant execute on function public.portfolio_submit_inquiry(jsonb) to anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio-media', 'portfolio-media', true, 20971520, array['image/png','image/jpeg','image/webp','image/gif']);

create policy portfolio_list_media on storage.objects for select to authenticated
  using (bucket_id = 'portfolio-media' and (select public.portfolio_is_admin()));
create policy portfolio_upload_media on storage.objects for insert to authenticated
  with check (bucket_id = 'portfolio-media' and (select public.portfolio_is_admin())
    and name ~ '^[a-f0-9-]{36}\.(png|jpg|webp|gif)$');

commit;
