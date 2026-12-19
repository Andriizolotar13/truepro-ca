-- Lets clients delete their own open jobs. Run before deploying the matching site code.
-- Jobs with a chosen pro stay, so the pro keeps the job and the contact.
begin;

drop policy if exists "Clients can delete own open jobs" on public.jobs;
create policy "Clients can delete own open jobs" on public.jobs for delete
  to authenticated
  using (auth.uid() = client_id and status = 'open');

commit;
