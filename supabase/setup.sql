create table if not exists public.portfolio_content (
  id text primary key check (id = 'site'),
  content jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.portfolio_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

alter table public.portfolio_content enable row level security;
alter table public.portfolio_admins enable row level security;

revoke all on table public.portfolio_content from anon, authenticated;
grant select on table public.portfolio_content to anon, authenticated;
grant insert, update, delete on table public.portfolio_content to authenticated;
grant select on table public.portfolio_admins to authenticated;

drop policy if exists "Portfolio content is public to read" on public.portfolio_content;
create policy "Portfolio content is public to read"
  on public.portfolio_content for select
  using (true);

drop policy if exists "Portfolio admins can insert content" on public.portfolio_content;
create policy "Portfolio admins can insert content"
  on public.portfolio_content for insert to authenticated
  with check (
    exists (
      select 1 from public.portfolio_admins
      where user_id = (select auth.uid())
    )
  );

drop policy if exists "Portfolio admins can update content" on public.portfolio_content;
create policy "Portfolio admins can update content"
  on public.portfolio_content for update to authenticated
  using (
    exists (
      select 1 from public.portfolio_admins
      where user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.portfolio_admins
      where user_id = (select auth.uid())
    )
  );

drop policy if exists "Portfolio admins can delete content" on public.portfolio_content;
create policy "Portfolio admins can delete content"
  on public.portfolio_content for delete to authenticated
  using (
    exists (
      select 1 from public.portfolio_admins
      where user_id = (select auth.uid())
    )
  );

drop policy if exists "Users can see their own portfolio admin entry" on public.portfolio_admins;
create policy "Users can see their own portfolio admin entry"
  on public.portfolio_admins for select to authenticated
  using (user_id = (select auth.uid()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio-images',
  'portfolio-images',
  true,
  8388608,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Portfolio images are public to read" on storage.objects;
create policy "Portfolio images are public to read"
  on storage.objects for select to public
  using (bucket_id = 'portfolio-images');

drop policy if exists "Portfolio admins can upload images" on storage.objects;
create policy "Portfolio admins can upload images"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'portfolio-images'
    and exists (
      select 1 from public.portfolio_admins
      where user_id = (select auth.uid())
    )
  );

drop policy if exists "Portfolio admins can update images" on storage.objects;
create policy "Portfolio admins can update images"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'portfolio-images'
    and exists (
      select 1 from public.portfolio_admins
      where user_id = (select auth.uid())
    )
  )
  with check (
    bucket_id = 'portfolio-images'
    and exists (
      select 1 from public.portfolio_admins
      where user_id = (select auth.uid())
    )
  );

drop policy if exists "Portfolio admins can delete images" on storage.objects;
create policy "Portfolio admins can delete images"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'portfolio-images'
    and exists (
      select 1 from public.portfolio_admins
      where user_id = (select auth.uid())
    )
  );
