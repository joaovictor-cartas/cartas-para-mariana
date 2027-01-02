-- Acompanhamento privado das leituras bíblicas (365 dias).
create table if not exists public.bible_reading_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  day_number integer not null check (day_number between 1 and 365),
  joao_read boolean not null default false,
  mari_read boolean not null default false,
  updated_at timestamptz not null default now(),
  unique (user_id, day_number)
);

alter table public.bible_reading_progress enable row level security;

drop policy if exists "Usuário pode consultar seu progresso bíblico" on public.bible_reading_progress;
create policy "Usuário pode consultar seu progresso bíblico"
on public.bible_reading_progress for select
using (auth.uid() = user_id);

drop policy if exists "Usuário pode registrar seu progresso bíblico" on public.bible_reading_progress;
create policy "Usuário pode registrar seu progresso bíblico"
on public.bible_reading_progress for insert
with check (auth.uid() = user_id);

drop policy if exists "Usuário pode atualizar seu progresso bíblico" on public.bible_reading_progress;
create policy "Usuário pode atualizar seu progresso bíblico"
on public.bible_reading_progress for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- Permissões SQL para usuários autenticados; a RLS continua isolando cada conta.
grant select, insert, update on table public.bible_reading_progress to authenticated;
