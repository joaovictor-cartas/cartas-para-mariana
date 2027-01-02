-- Execute este arquivo no SQL Editor do projeto Supabase já utilizado pelo site.
-- Cria uma tabela de memórias e um bucket PRIVADO para as fotografias do scrapbook.

create table if not exists public.memories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  memory_date date not null,
  place text,
  music text,
  description text,
  image_path text,
  video_path text,
  deleted_at timestamptz,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

alter table public.memories enable row level security;

drop policy if exists "Usuário pode ler suas próprias memórias" on public.memories;
create policy "Usuário pode ler suas próprias memórias" on public.memories
  for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Usuário pode criar suas próprias memórias" on public.memories;
create policy "Usuário pode criar suas próprias memórias" on public.memories
  for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Usuário pode editar suas próprias memórias" on public.memories;
create policy "Usuário pode editar suas próprias memórias" on public.memories
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Usuário pode apagar suas próprias memórias" on public.memories;
create policy "Usuário pode apagar suas próprias memórias" on public.memories
  for delete to authenticated using (auth.uid() = user_id);

create index if not exists memories_user_date_idx on public.memories (user_id, memory_date desc);

insert into storage.buckets (id, name, public)
values ('memorias', 'memorias', false)
on conflict (id) do update set public = false;

drop policy if exists "Usuário pode ver suas fotos de memórias" on storage.objects;
create policy "Usuário pode ver suas fotos de memórias" on storage.objects
  for select to authenticated using (bucket_id = 'memorias' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "Usuário pode enviar suas fotos de memórias" on storage.objects;
create policy "Usuário pode enviar suas fotos de memórias" on storage.objects
  for insert to authenticated with check (bucket_id = 'memorias' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "Usuário pode apagar suas fotos de memórias" on storage.objects;
create policy "Usuário pode apagar suas fotos de memórias" on storage.objects
  for delete to authenticated using (bucket_id = 'memorias' and (storage.foldername(name))[1] = auth.uid()::text);
