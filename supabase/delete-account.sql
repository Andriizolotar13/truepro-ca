-- Lets signed-in users delete their own account. Run before deploying the matching site code.
begin;

-- Takes no arguments: it can only ever delete the account that calls it.
create or replace function public.delete_my_account()
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  target uuid := auth.uid();
begin
  if target is null then
    raise exception 'Not signed in';
  end if;

  -- These two references do not cascade, so they would block the deletion.
  delete from public.reviews where target in (client_id, pro_id);
  update public.jobs
    set selected_pro_id = null,
        status = case when status = 'in_progress' then 'open' else status end
    where selected_pro_id = target;

  -- Cascades to the profile, jobs, quotes and notifications.
  delete from auth.users where id = target;
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- Lets users remove files they uploaded, so their photos can go with the account.
drop policy if exists "Users can delete own uploads" on storage.objects;
create policy "Users can delete own uploads" on storage.objects for delete
  to authenticated
  using (bucket_id in ('media', 'avatars', 'job-photos') and owner_id = auth.uid()::text);

commit;
