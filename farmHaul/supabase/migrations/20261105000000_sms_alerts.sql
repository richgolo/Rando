-- =====================================================================
-- FarmHaul SMS alerts
-- Run this AFTER 20261026000000_farmhaul_schema.sql
-- (Supabase > SQL Editor > paste > Run).
-- Explained in docs/10-sms-alerts.md
--
-- How it works:
--   1. Triggers below add a row to "notifications" when
--        - a transporter makes an offer        -> text the farmer
--        - the farmer accepts an offer          -> text the transporter
--        - an assigned job is cancelled          -> text the other side
--   2. A Supabase Database Webhook calls the "send-sms" Edge Function
--      for each new row, and that function sends the text.
-- The app itself never sends texts and can't read this table.
-- =====================================================================

create table public.notifications (
  id           bigint generated always as identity primary key,
  recipient_id uuid not null references public.profiles (id) on delete cascade,
  phone        text not null,
  kind         text not null check (kind in ('NEW_OFFER', 'OFFER_ACCEPTED', 'JOB_CANCELLED')),
  message      text not null,
  request_id   uuid references public.requests (id) on delete cascade,
  -- Stops the same alert going out twice (e.g. a transporter withdrawing
  -- and re-offering over and over would otherwise spam the farmer).
  dedupe_key   text not null unique,
  -- PENDING -> SENDING -> SENT / FAILED, or LOGGED when no SMS service is set up yet
  status       text not null default 'PENDING'
               check (status in ('PENDING', 'SENDING', 'SENT', 'FAILED', 'LOGGED')),
  error        text,
  provider_id  text,
  created_at   timestamptz not null default now(),
  sent_at      timestamptz
);

create index notifications_status_idx on public.notifications (status, created_at);

-- Private table: no access from the app at all. Only the Edge Function
-- (using the service role key) reads and updates it.
alter table public.notifications enable row level security;
revoke all on public.notifications from anon, authenticated;
grant select, update on public.notifications to service_role;


-- Short, plain-text pieces used in the messages (SMS: no fancy characters).
create function public.sms_load(r public.requests)
returns text
language sql immutable
as $$
  select r.quantity::text || ' ' || r.unit || ' of ' || r.produce
$$;


-- 1. New offer -> text the farmer
create function public.notify_new_offer()
returns trigger
language plpgsql security definer set search_path = public
as $$
declare
  v_request     requests;
  v_farmer      profiles;
  v_transporter profiles;
begin
  if new.status <> 'ACTIVE' then
    return new;
  end if;

  select * into v_request     from requests where id = new.request_id;
  select * into v_farmer      from profiles where id = v_request.farmer_id;
  select * into v_transporter from profiles where id = new.transporter_id;

  insert into notifications (recipient_id, phone, kind, request_id, dedupe_key, message)
  values (
    v_farmer.id, v_farmer.phone, 'NEW_OFFER', v_request.id,
    'offer:' || v_request.id || ':' || new.transporter_id,
    'FarmHaul: ' || v_transporter.full_name || ' offered GHS ' || new.price_ghs
      || ' to carry your ' || sms_load(v_request)
      || ' from ' || v_request.pickup_area || ' to ' || v_request.destination_area
      || '. Open FarmHaul to see offers and accept.'
  )
  on conflict (dedupe_key) do nothing;

  return new;
end;
$$;

create trigger offers_notify_insert
  after insert on public.offers
  for each row execute function public.notify_new_offer();


-- 2. Offer accepted (a job is created) -> text the winning transporter
create function public.notify_offer_accepted()
returns trigger
language plpgsql security definer set search_path = public
as $$
declare
  v_offer       offers;
  v_request     requests;
  v_farmer      profiles;
  v_transporter profiles;
begin
  select * into v_offer       from offers   where id = new.accepted_offer_id;
  select * into v_request     from requests where id = new.request_id;
  select * into v_farmer      from profiles where id = v_request.farmer_id;
  select * into v_transporter from profiles where id = v_offer.transporter_id;

  insert into notifications (recipient_id, phone, kind, request_id, dedupe_key, message)
  values (
    v_transporter.id, v_transporter.phone, 'OFFER_ACCEPTED', v_request.id,
    'accepted:' || new.id,
    'FarmHaul: ' || v_farmer.full_name || ' accepted your offer of GHS ' || v_offer.price_ghs
      || ' for ' || sms_load(v_request)
      || '. Pickup ' || to_char(v_request.pickup_date, 'Dy FMDD Mon')
      || ' at ' || v_request.pickup_area || ' (' || v_request.pickup_landmark || ')'
      || '. Farmer phone: ' || v_farmer.phone || '.'
  )
  on conflict (dedupe_key) do nothing;

  return new;
end;
$$;

create trigger jobs_notify_insert
  after insert on public.jobs
  for each row execute function public.notify_offer_accepted();


-- 3. An ASSIGNED job is cancelled -> text whoever did NOT cancel it
-- (Runs on requests, because cancel_request sets the reason there.)
create function public.notify_job_cancelled()
returns trigger
language plpgsql security definer set search_path = public
as $$
declare
  v_job_id      uuid;
  v_transporter_id uuid;
  v_farmer      profiles;
  v_transporter profiles;
  v_actor       profiles;
  v_other       profiles;
begin
  if not (old.status = 'ASSIGNED' and new.status = 'CANCELLED') then
    return new;
  end if;

  select j.id, o.transporter_id into v_job_id, v_transporter_id
    from jobs j join offers o on o.id = j.accepted_offer_id
    where j.request_id = new.id;
  select * into v_transporter from profiles where id = v_transporter_id;
  select * into v_farmer      from profiles where id = new.farmer_id;

  if auth.uid() = v_transporter.id then
    v_actor := v_transporter; v_other := v_farmer;
  else
    v_actor := v_farmer; v_other := v_transporter;
  end if;

  insert into notifications (recipient_id, phone, kind, request_id, dedupe_key, message)
  values (
    v_other.id, v_other.phone, 'JOB_CANCELLED', new.id,
    'cancelled:' || v_job_id,
    'FarmHaul: ' || v_actor.full_name || ' cancelled the job for ' || sms_load(new)
      || ' (' || new.pickup_area || ' to ' || new.destination_area
      || ', ' || to_char(new.pickup_date, 'Dy FMDD Mon') || ').'
      || coalesce(' Reason: ' || left(new.cancel_reason, 100), '')
  )
  on conflict (dedupe_key) do nothing;

  return new;
end;
$$;

create trigger requests_notify_cancel
  after update of status on public.requests
  for each row execute function public.notify_job_cancelled();

-- These run only as triggers, never called directly from the app.
revoke execute on function public.notify_new_offer()      from public, anon, authenticated;
revoke execute on function public.notify_offer_accepted() from public, anon, authenticated;
revoke execute on function public.notify_job_cancelled()  from public, anon, authenticated;
