
-- ============================================================
-- SHREEM SOLUTIONS
-- Content Publish Tracking
-- Version: 002
-- ============================================================

-- 1. SINGLETON PUBLICATION STATE
create table if not exists public.content_publish_state (
  id integer primary key default 1 check (id = 1),
  revision bigint not null default 0,
  last_triggered_revision bigint not null default 0,
  last_triggered_at timestamptz,
  updated_at timestamptz not null default now()
);

insert into public.content_publish_state (id)
values (1)
on conflict (id) do nothing;


-- 2. TRACK CONTENT CHANGES
create or replace function public.mark_content_changed()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.content_publish_state
  set
    revision = revision + 1,
    updated_at = now()
  where id = 1;

  return null;
end;
$$;


-- 3. CONTENT CHANGE TRIGGERS

drop trigger if exists track_products_changes on public.products;
create trigger track_products_changes
after insert or update or delete on public.products
for each statement execute function public.mark_content_changed();

drop trigger if exists track_product_images_changes on public.product_images;
create trigger track_product_images_changes
after insert or update or delete on public.product_images
for each statement execute function public.mark_content_changed();

drop trigger if exists track_product_categories_changes on public.product_categories;
create trigger track_product_categories_changes
after insert or update or delete on public.product_categories
for each statement execute function public.mark_content_changed();

drop trigger if exists track_blog_posts_changes on public.blog_posts;
create trigger track_blog_posts_changes
after insert or update or delete on public.blog_posts
for each statement execute function public.mark_content_changed();

drop trigger if exists track_blog_categories_changes on public.blog_categories;
create trigger track_blog_categories_changes
after insert or update or delete on public.blog_categories
for each statement execute function public.mark_content_changed();


-- 4. SECURE PUBLICATION STATE
alter table public.content_publish_state enable row level security;

revoke all on public.content_publish_state from public, anon, authenticated;
grant select on public.content_publish_state to authenticated;

drop policy if exists "Content editors can read publish state"
on public.content_publish_state;

create policy "Content editors can read publish state"
on public.content_publish_state
for select
to authenticated
using (
  public.has_role(array['super_admin', 'admin', 'content_editor'])
);

-- ============================================================
-- END OF MIGRATION
-- ============================================================
