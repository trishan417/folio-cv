-- Run once in a dedicated Folio project, as the database owner.
begin;
create table public.folio_workspaces (
 owner_id uuid primary key references auth.users(id) on delete cascade default auth.uid(),
 revision uuid not null default gen_random_uuid(),
 payload jsonb not null check(jsonb_typeof(payload)='object' and octet_length(payload::text)<=24000000)
);
alter table public.folio_workspaces enable row level security;
revoke all on public.folio_workspaces from public,anon,authenticated;
grant select,insert(payload),update(payload,revision) on public.folio_workspaces to authenticated;
create policy read_own on public.folio_workspaces for select to authenticated using ((select auth.uid())=owner_id);
create policy add_own on public.folio_workspaces for insert to authenticated with check ((select auth.uid())=owner_id);
create policy edit_own on public.folio_workspaces for update to authenticated using ((select auth.uid())=owner_id) with check ((select auth.uid())=owner_id);
-- Require a recent login, including for Google accounts. Revoked tokens
-- cannot recreate the workspace after deletion because of the foreign key.
create schema folio_private;
revoke all on schema folio_private from public,anon;
grant usage on schema folio_private to authenticated;
create function folio_private.delete_self() returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not exists (
 select 1 from auth.sessions where user_id=auth.uid() and id=(auth.jwt()->>'session_id')::uuid and created_at > now()-interval '5 minutes'
 ) then raise exception 'Sign in again before deletion'; end if;
 delete from auth.users where id=auth.uid();
end $$;
revoke all on function folio_private.delete_self() from public,anon;
grant execute on function folio_private.delete_self() to authenticated;
create function public.folio_delete_self() returns void language sql security invoker set search_path='' as $$
 select folio_private.delete_self()
$$;
revoke all on function public.folio_delete_self() from public,anon;
grant execute on function public.folio_delete_self() to authenticated;
commit;
