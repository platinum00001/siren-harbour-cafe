-- Applied to Supabase project james-sites (oiousqgzqcjanikglkxl) on 2026-12-08 as migration "siren_harbour_schema".
-- Own schema; NOT exposed through the Data API. All writes go through the edge function siren-harbour-api, which inserts as role anon (RLS insert-only).
create schema if not exists siren_harbour;
create table siren_harbour.contact_messages (
  id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 120), email text not null check (char_length(email) between 5 and 200),
  phone text check (phone is null or char_length(phone) <= 30), message text not null check (char_length(message) between 1 and 4000),
  page text check (page is null or char_length(page) <= 200), client_hash text, email_status text);
create table siren_harbour.catering_inquiries (
  id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 120), email text not null check (char_length(email) between 5 and 200),
  phone text check (phone is null or char_length(phone) <= 30), event_type text check (event_type is null or char_length(event_type) <= 80),
  event_date text check (event_date is null or char_length(event_date) <= 60), guests int check (guests is null or guests between 1 and 5000),
  service text check (service is null or service in ('in_cafe','delivery','not_sure')), notes text check (notes is null or char_length(notes) <= 4000),
  client_hash text, email_status text);
create table siren_harbour.pizza_notify (
  id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(),
  email text not null check (char_length(email) between 5 and 200), name text check (name is null or char_length(name) <= 120),
  zip text check (zip is null or char_length(zip) <= 10), client_hash text);
create unique index pizza_notify_email_uq on siren_harbour.pizza_notify (lower(email));
create or replace function siren_harbour.rate_limit() returns trigger language plpgsql security definer set search_path = siren_harbour, pg_temp as $$
declare n int;
begin
  if new.client_hash is null then return new; end if;
  execute format('select count(*) from siren_harbour.%I where client_hash = $1 and created_at > now() - interval ''1 hour''', tg_table_name) into n using new.client_hash;
  if n >= 8 then raise exception 'Too many submissions. Please try again later.' using errcode = '54000'; end if;
  return new;
end $$;
revoke all on function siren_harbour.rate_limit() from public, anon, authenticated;
create trigger rl before insert on siren_harbour.contact_messages for each row execute function siren_harbour.rate_limit();
create trigger rl before insert on siren_harbour.catering_inquiries for each row execute function siren_harbour.rate_limit();
create trigger rl before insert on siren_harbour.pizza_notify for each row execute function siren_harbour.rate_limit();
alter table siren_harbour.contact_messages enable row level security;
alter table siren_harbour.catering_inquiries enable row level security;
alter table siren_harbour.pizza_notify enable row level security;
create policy anon_insert on siren_harbour.contact_messages for insert to anon with check (true);
create policy anon_insert on siren_harbour.catering_inquiries for insert to anon with check (true);
create policy anon_insert on siren_harbour.pizza_notify for insert to anon with check (true);
grant usage on schema siren_harbour to anon;
grant insert on siren_harbour.contact_messages, siren_harbour.catering_inquiries, siren_harbour.pizza_notify to anon;
