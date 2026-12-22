create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 160 and title ~ '[^[:space:]]'),
  completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index tasks_user_created_idx on public.tasks (user_id, created_at desc, id desc);

create function public.set_task_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger update_task_timestamp before update on public.tasks
  for each row execute function public.set_task_updated_at();

alter table public.tasks enable row level security;

create policy read_own_tasks on public.tasks for select to authenticated
  using ((select auth.uid()) = user_id);
create policy insert_own_tasks on public.tasks for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy update_own_tasks on public.tasks for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy delete_own_tasks on public.tasks for delete to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.tasks from public, anon, authenticated;
grant select, delete, insert (title, completed), update (title, completed)
  on public.tasks to authenticated;
