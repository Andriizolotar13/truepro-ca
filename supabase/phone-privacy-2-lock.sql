-- Phone privacy, step 2 of 2. Run AFTER the matching site code is live:
-- the older code reads every profile column and stops working after this.
begin;

-- Everyone can still read profiles, except the phone column.
-- A column added to profiles later needs its own grant here.
revoke select on public.profiles from public, anon, authenticated;
grant select (
  id, role, full_name, business_name, city, province, bio, avatar_url, categories,
  hourly_rate_cad, service_radius_km, is_verified, portfolio_urls, created_at
) on public.profiles to anon, authenticated;

-- Accepting a quote sends the client's phone to the pro, so only the job's client
-- may change a quote, and only its status.
drop policy if exists "Pros or clients can update quotes" on public.quotes;
drop policy if exists "Job clients can update quote status" on public.quotes;
create policy "Job clients can update quote status" on public.quotes for update
  using (auth.uid() in (select client_id from public.jobs where id = job_id))
  with check (auth.uid() in (select client_id from public.jobs where id = job_id));

revoke update on public.quotes from public, anon, authenticated;
grant update (status) on public.quotes to authenticated;

commit;

-- Check: both "can read" columns must be false, and quote_update_policies must be 1.
select
  has_column_privilege('anon', 'public.profiles', 'phone', 'select') as guest_can_read_phone,
  has_column_privilege('authenticated', 'public.profiles', 'phone', 'select') as user_can_read_phone,
  (select count(*) from pg_policies
    where schemaname = 'public' and tablename = 'quotes' and cmd in ('UPDATE', 'ALL')) as quote_update_policies;
