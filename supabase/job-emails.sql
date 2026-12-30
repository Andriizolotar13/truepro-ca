-- Emails pros about new jobs and widens job alerts from one city to the whole GTA.
-- Replaces notify_pros_on_new_job from schema.sql. Safe to run more than once.
-- Emails stay OFF until the last step in this file.
begin;

create extension if not exists pg_net;

-- Not exposed by the API: visitors and users cannot reach anything in here.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.job_email_settings (
  only_row boolean primary key default true check (only_row),
  enabled boolean not null default false
);
insert into private.job_email_settings default values on conflict do nothing;

create table if not exists private.job_email_prefs (
  user_id uuid primary key references auth.users(id) on delete cascade,
  token uuid not null unique default gen_random_uuid(),
  enabled boolean not null default true
);

-- Kept when a job is deleted, so deleting and reposting does not reset the limits.
create table if not exists private.job_email_log (
  id bigint generated always as identity primary key,
  client_id uuid,
  recipients integer not null,
  sent_at timestamptz not null default now()
);

-- Same city, or both in the GTA and Hamilton. Keep in step with the Ontario list in types/index.ts.
create or replace function private.same_job_area(a_city text, a_province text, b_city text, b_province text)
returns boolean
language sql immutable set search_path = ''
as $$
  select a_province = b_province and (
    a_city = b_city
    or (a_province = 'ON'
      and a_city = any(gta.cities)
      and b_city = any(gta.cities))
  )
  from (select array['Toronto', 'Mississauga', 'Brampton', 'Markham', 'Vaughan',
    'Oakville', 'Richmond Hill', 'Burlington', 'Hamilton',
    'Pickering', 'Ajax', 'Whitby', 'Oshawa'] as cities) gta;
$$;

create or replace function private.pros_for_job(j public.jobs)
returns setof uuid
language sql stable set search_path = ''
as $$
  select p.id from public.profiles p
  where p.role = 'pro'
    and p.id is distinct from j.client_id
    and private.same_job_area(p.city, p.province, j.city, j.province)
    and (coalesce(cardinality(p.categories), 0) = 0 or j.category = any(p.categories));
$$;

-- One malformed address makes Resend reject the whole batch, so those are skipped.
-- Keep these rules the same as lib/email.ts.
create or replace function private.is_sendable_email(email text)
returns boolean
language sql immutable set search_path = ''
as $$
  select coalesce(
    length(email) <= 254
    and length(split_part(email, '@', 1)) <= 64
    and split_part(email, '@', 2) !~ '[^.]{64}'
    and email ~* '^[a-z0-9_%+''-]+(\.[a-z0-9_%+''-]+)*@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+([a-z]{2,63}|xn--[a-z0-9-]*[a-z0-9])$'
    and email !~* '[@.](example\.(com|net|org)|example|test|invalid|localhost)$',
    false);
$$;

-- Plain text on purpose: a job title cannot add formatting or hidden links.
create or replace function private.send_job_emails(j public.jobs, recipients uuid[], job_path text, max_emails integer)
returns integer
language plpgsql set search_path = ''
as $$
declare
  api_key text;
  emails jsonb;
  site constant text := 'https://www.truepro-gta.ca';
  title text := left(regexp_replace(j.title, '\s+', ' ', 'g'), 80);
  category text := left(regexp_replace(j.category, '\s+', ' ', 'g'), 40);
  city text := left(regexp_replace(j.city, '\s+', ' ', 'g'), 40);
begin
  select decrypted_secret into api_key from vault.decrypted_secrets where name = 'resend_api_key';
  if api_key is null then
    raise exception 'Secret resend_api_key is missing in Vault';
  end if;

  insert into private.job_email_prefs (user_id)
    select u.id from auth.users u where u.id = any(recipients)
    on conflict do nothing;

  select jsonb_agg(jsonb_build_object(
    'from', 'TruePro <noreply@truepro-gta.ca>',
    'to', jsonb_build_array(u.email),
    'subject', 'New ' || category || ' job in ' || city,
    'text', concat_ws(E'\n',
      'A homeowner posted a new job on TruePro.',
      '',
      title,
      category || ', ' || city,
      '',
      'See the details and send a quote:',
      site || job_path,
      '',
      '--',
      'You get this email because you joined TruePro as a pro.',
      'Stop these emails: ' || site || '/job-emails?token=' || u.token),
    'headers', jsonb_build_object(
      'List-Unsubscribe', '<' || site || '/api/job-emails?token=' || u.token || '>',
      'List-Unsubscribe-Post', 'List-Unsubscribe=One-Click')
  )) into emails
  from (
    select au.email, prefs.token
    from auth.users au
    join private.job_email_prefs prefs on prefs.user_id = au.id
    where au.id = any(recipients)
      and prefs.enabled
      and private.is_sendable_email(au.email)
      and au.email_confirmed_at is not null
    limit max_emails
  ) u;

  if emails is null then
    return 0;
  end if;

  perform net.http_post(
    url := 'https://api.resend.com/emails/batch',
    body := emails,
    headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || api_key)
  );
  return jsonb_array_length(emails);
end;
$$;

create or replace function public.notify_pros_on_new_job()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  pros uuid[] := array(select private.pros_for_job(new));
  sent_today integer;
  sent integer;
begin
  insert into public.notifications (user_id, type, title, message, link)
  select pro, 'new_job', 'New ' || new.category || ' Job in ' || new.city, new.title, '/jobs/' || new.id
  from unnest(pros) as pro;

  -- An email problem must never stop a homeowner from posting a job.
  begin
    if not (select enabled from private.job_email_settings) then
      return new;
    end if;

    -- One client can trigger emails for 3 jobs a day.
    if (select count(*) from private.job_email_log
        where client_id = new.client_id and sent_at > now() - interval '1 day') >= 3 then
      return new;
    end if;

    -- Resend's free plan allows 100 emails a day. Keep 20 for password resets.
    select coalesce(sum(recipients), 0) into sent_today
      from private.job_email_log where sent_at > now() - interval '1 day';
    if sent_today >= 80 then
      raise warning 'Job emails skipped: daily limit reached';
      return new;
    end if;

    sent := private.send_job_emails(new, pros, '/jobs/' || new.id, 80 - sent_today);
    if sent > 0 then
      insert into private.job_email_log (client_id, recipients) values (new.client_id, sent);
    end if;
  exception when others then
    raise warning 'Job emails failed: %', sqlerrm;
  end;
  return new;
end;
$$;

-- Sends one sample email to one registered address. Creates no job and alerts no pros.
create or replace function private.test_job_email(test_email text)
returns text
language plpgsql set search_path = ''
as $$
declare
  target uuid;
  sample public.jobs := jsonb_populate_record(null::public.jobs, jsonb_build_object(
    'title', 'TEST: fix a kitchen tap', 'category', 'Minor Plumbing', 'city', 'Toronto', 'province', 'ON'));
begin
  select id into target from auth.users where lower(email) = lower(trim(test_email));
  if target is null then
    raise exception 'No TruePro account uses this email';
  end if;
  if private.send_job_emails(sample, array[target], '/jobs', 1) = 0 then
    raise exception 'Not sent: this email is malformed or not confirmed, or job emails are turned off for it';
  end if;
  return 'Sent. Check the inbox and the spam folder.';
end;
$$;

-- The token in each email turns job emails off or on for that person only.
create or replace function public.set_job_emails(email_token uuid, turn_on boolean)
returns boolean
language sql security definer set search_path = ''
as $$
  with changed as (
    update private.job_email_prefs set enabled = turn_on where token = email_token returning 1
  )
  select exists (select 1 from changed);
$$;
revoke all on function public.set_job_emails(uuid, boolean) from public;
grant execute on function public.set_job_emails(uuid, boolean) to anon, authenticated;

commit;

-- Check: emails_enabled is false the first time you run this file.
select enabled as emails_enabled,
  exists (select 1 from vault.decrypted_secrets where name = 'resend_api_key') as key_added
from private.job_email_settings;

-- Test, one line at a time in a new query:
--   select private.test_job_email('your account email');
--   select status_code, left(content, 200) from net._http_response order by id desc limit 1;  -- expect 200
-- Turn on for everyone:
--   update private.job_email_settings set enabled = true;
-- Turn off:
--   update private.job_email_settings set enabled = false;
