-- =====================================================================
-- Museu de Bugs: banco de dados
-- Como usar: Supabase > SQL Editor > New query > cole tudo > Run.
-- Pode rodar de novo sem quebrar (usa "if not exists" / "or replace").
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Tabela de bugs (as "obras" do museu)
--    As mesmas regras de src/lib/validation.ts são repetidas aqui como
--    CHECK, então o banco recusa dado inválido mesmo vindo de fora do site.
-- ---------------------------------------------------------------------
create table if not exists public.bugs (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  titulo      text not null check (char_length(trim(titulo)) between 3 and 80),
  descricao   text not null check (char_length(trim(descricao)) between 10 and 500),
  origem      text not null check (char_length(trim(origem)) between 2 and 60),
  gravidade   int  not null check (gravidade between 1 and 5),
  imagem_url  text check (imagem_url is null or char_length(imagem_url) <= 500),
  votos       int  not null default 0
);

-- ---------------------------------------------------------------------
-- 2. Tabela de votos
--    Cada navegador ganha um id aleatório (voter_id). O UNIQUE impede
--    que o mesmo navegador vote duas vezes no mesmo bug.
-- ---------------------------------------------------------------------
create table if not exists public.votos (
  bug_id     uuid not null references public.bugs(id) on delete cascade,
  voter_id   uuid not null,
  created_at timestamptz not null default now(),
  primary key (bug_id, voter_id)
);

-- ---------------------------------------------------------------------
-- 3. Contador de votos
--    Quando entra um voto, este gatilho soma 1 em bugs.votos.
--    "security definer" deixa o gatilho atualizar a tabela mesmo que o
--    visitante (anon) não tenha permissão de UPDATE.
-- ---------------------------------------------------------------------
create or replace function public.contar_voto()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.bugs set votos = votos + 1 where id = new.bug_id;
  return new;
end;
$$;

drop trigger if exists ao_votar on public.votos;
create trigger ao_votar
  after insert on public.votos
  for each row execute function public.contar_voto();

-- ---------------------------------------------------------------------
-- 4. Segurança (RLS)
--    Visitante pode LER bugs, CADASTRAR bug e VOTAR.
--    Ninguém pelo site pode editar nem apagar (não existe política para isso).
--    No cadastro, votos precisa começar em 0 (ninguém cria bug já com 9999 votos).
-- ---------------------------------------------------------------------
alter table public.bugs  enable row level security;
alter table public.votos enable row level security;

-- Permissões da API: o site (papel "anon") só pode ler e cadastrar bugs
-- e registrar votos. Sem estes GRANTs a API não enxerga as tabelas.
grant usage on schema public to anon, authenticated;
grant select, insert on public.bugs  to anon, authenticated;
grant insert         on public.votos to anon, authenticated;

drop policy if exists "todos leem bugs" on public.bugs;
create policy "todos leem bugs" on public.bugs
  for select using (true);

drop policy if exists "todos cadastram bugs" on public.bugs;
create policy "todos cadastram bugs" on public.bugs
  for insert with check (votos = 0);

drop policy if exists "todos votam" on public.votos;
create policy "todos votam" on public.votos
  for insert with check (true);

-- ---------------------------------------------------------------------
-- 5. Imagens (Storage)
--    Bucket público "bugs": qualquer um vê, qualquer um envia imagem
--    de até 2 MB. Ninguém apaga nem substitui.
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('bugs', 'bugs', true, 2097152, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do nothing;

drop policy if exists "todos enviam imagem" on storage.objects;
create policy "todos enviam imagem" on storage.objects
  for insert with check (bucket_id = 'bugs');

-- ---------------------------------------------------------------------
-- 6. Ranking ao vivo
--    Liga o Realtime na tabela bugs para o site ver votos novos na hora.
-- ---------------------------------------------------------------------
do $$
begin
  alter publication supabase_realtime add table public.bugs;
exception when duplicate_object then null;
end $$;
