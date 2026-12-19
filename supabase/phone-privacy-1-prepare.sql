-- Phone privacy, step 1 of 2. Run BEFORE deploying the matching site code.
-- Only adds functions, so the current site keeps working.
begin;

-- The signed-in user's own phone.
create or replace function public.get_my_phone()
returns text
language sql stable security definer set search_path = ''
as $$
  select p.phone from public.profiles p where p.id = auth.uid();
$$;

-- The other party's phone, only for the client and the pro of an accepted job.
-- The pro must have sent a quote, so a client cannot pick a stranger to see their number.
create or replace function public.get_job_contact_phone(p_job_id uuid)
returns text
language sql stable security definer set search_path = ''
as $$
  select p.phone
  from public.jobs j
  join public.quotes q
    on q.job_id = j.id and q.pro_id = j.selected_pro_id and q.status = 'accepted'
  join public.profiles p
    on p.id = case when j.client_id = auth.uid() then j.selected_pro_id else j.client_id end
  where j.id = p_job_id
    and j.status in ('in_progress', 'completed')
    and auth.uid() in (j.client_id, j.selected_pro_id);
$$;

revoke all on function public.get_my_phone() from public, anon;
revoke all on function public.get_job_contact_phone(uuid) from public, anon;
grant execute on function public.get_my_phone() to authenticated;
grant execute on function public.get_job_contact_phone(uuid) to authenticated;

commit;
