
-- ============================================================
-- SHREEM SOLUTIONS
-- Atomic Content Publication Lock
-- Version: 003
-- ============================================================

-- 1. ADD LOCK COLUMNS
alter table public.content_publish_state
add column if not exists deploy_lock_id uuid,
add column if not exists deploy_lock_expires_at timestamptz,
add column if not exists locked_revision bigint;


-- 2. ATOMICALLY CLAIM A PENDING PUBLICATION
create or replace function public.claim_content_publish()
returns table (
  claimed boolean,
  claimed_revision bigint,
  lock_id uuid
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_lock_id uuid;
  v_revision bigint;
begin
  update public.content_publish_state
  set
    deploy_lock_id = gen_random_uuid(),
    deploy_lock_expires_at = now() + interval '15 minutes',
    locked_revision = revision,
    last_triggered_revision = revision,
    last_triggered_at = now(),
    updated_at = now()
  where id = 1
    and revision > last_triggered_revision
    and (
      deploy_lock_id is null
      or deploy_lock_expires_at < now()
    )
  returning deploy_lock_id, revision
  into v_lock_id, v_revision;

  if v_lock_id is null then
    return query select false, null::bigint, null::uuid;
  else
    return query select true, v_revision, v_lock_id;
  end if;
end;
$$;


-- 3. RELEASE A PUBLICATION LOCK
create or replace function public.release_content_publish(
  p_lock_id uuid,
  p_success boolean
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.content_publish_state
  set
    last_triggered_revision = case
      when p_success then last_triggered_revision
      else least(last_triggered_revision, locked_revision - 1)
    end,
    deploy_lock_id = null,
    deploy_lock_expires_at = null,
    locked_revision = null,
    updated_at = now()
  where id = 1
    and deploy_lock_id = p_lock_id;

  return found;
end;
$$;


-- 4. RESTRICT RPC ACCESS TO SERVER ROLE
revoke all on function public.claim_content_publish()
from public, anon, authenticated;

revoke all on function public.release_content_publish(uuid, boolean)
from public, anon, authenticated;

grant execute on function public.claim_content_publish()
to service_role;

grant execute on function public.release_content_publish(uuid, boolean)
to service_role;


-- ============================================================
-- END OF MIGRATION
-- ============================================================
