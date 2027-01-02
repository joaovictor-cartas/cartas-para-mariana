-- Migração aditiva de integridade — 02/01/2027
-- Execute no SQL Editor do MESMO projeto Supabase usado pelo site.
-- Não remove registros, não altera conteúdo e pode ser executada novamente.

-- Campos já utilizados pelo frontend, ausentes dos scripts-base antigos.
alter table if exists public.letters
  add column if not exists deleted_at timestamptz,
  add column if not exists unlock_date date;

alter table if exists public.memories
  add column if not exists deleted_at timestamptz,
  add column if not exists video_path text,
  add column if not exists updated_at timestamptz not null default now();

-- A lixeira também inclui registros do universo. Adiciona deleted_at apenas
-- às tabelas que já existem, sem criar tabelas incompletas.
do $$
declare
  table_name text;
begin
  foreach table_name in array array['personal_entries','stickers','universe_planets','universe_memories']
  loop
    if to_regclass(format('public.%I', table_name)) is not null then
      execute format('alter table public.%I add column if not exists deleted_at timestamptz', table_name);
    end if;
  end loop;
end $$;

-- RLS: o dono pode atualizar somente as próprias linhas.
-- As políticas existentes de leitura/inserção/exclusão são preservadas.
do $$
declare
  table_name text;
begin
  foreach table_name in array array['letters','memories','personal_entries','stickers','universe_planets','universe_memories']
  loop
    if to_regclass(format('public.%I', table_name)) is not null then
      execute format('alter table public.%I enable row level security', table_name);
      execute format('drop policy if exists "owner_update_own_rows" on public.%I', table_name);
      execute format(
        'create policy "owner_update_own_rows" on public.%I for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id)',
        table_name
      );
    end if;
  end loop;
end $$;

-- Garante que o bucket de memórias permaneça privado.
insert into storage.buckets (id, name, public)
values ('memorias', 'memorias', false)
on conflict (id) do update set public = false;

-- Atualização de arquivos privados existentes: somente a pasta do usuário.
drop policy if exists "Usuário pode atualizar suas fotos de memórias" on storage.objects;
create policy "Usuário pode atualizar suas fotos de memórias"
on storage.objects for update to authenticated
using (bucket_id = 'memorias' and (storage.foldername(name))[1] = auth.uid()::text)
with check (bucket_id = 'memorias' and (storage.foldername(name))[1] = auth.uid()::text);

-- Observação importante:
-- Esta migração NÃO move public/foto-do-casal.jpg. O arquivo continua público
-- até ser migrado manualmente para um bucket privado e a capa ser atualizada.
