-- Execute este arquivo no SQL Editor do seu projeto Supabase.
-- Cada usuário só pode visualizar e alterar as próprias cartas.

create table if not exists public.letters (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  number integer not null,
  date date not null,
  title text not null,
  body text not null,
  unlock_date date,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, number)
);

alter table public.letters enable row level security;

drop policy if exists "Usuário pode ler suas próprias cartas" on public.letters;
create policy "Usuário pode ler suas próprias cartas"
on public.letters for select
using (auth.uid() = user_id);

drop policy if exists "Usuário pode criar suas próprias cartas" on public.letters;
create policy "Usuário pode criar suas próprias cartas"
on public.letters for insert
with check (auth.uid() = user_id);

drop policy if exists "Usuário pode editar suas próprias cartas" on public.letters;
create policy "Usuário pode editar suas próprias cartas"
on public.letters for update to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Usuário pode apagar suas próprias cartas" on public.letters;
create policy "Usuário pode apagar suas próprias cartas"
on public.letters for delete
using (auth.uid() = user_id);

create index if not exists letters_user_date_idx
on public.letters (user_id, date desc);