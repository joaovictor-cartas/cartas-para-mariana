# Cartas para Mariana

Aplicação React + Vite com autenticação Supabase, arquivo de cartas e scrapbook privado de memórias.

## Recursos
- Login e cadastro com Supabase Auth.
- Arquivo de cartas com criação, leitura, edição, busca e exportação TXT.
- Scrapbook em cartões com fotografia, data, lugar, música e legenda.
- Fotografias novas do scrapbook guardadas em bucket privado no Supabase Storage, com acesso por usuário.
- Interface responsiva com estética de praia, papel, conchas e tons suaves.

## Atualização do banco
O banco já utilizado pelas cartas deve continuar conectado. Não execute novamente o schema inicial se as cartas já estão funcionando. Para ativar o scrapbook, execute o arquivo `supabase/memorias.sql` no SQL Editor do mesmo projeto Supabase. Há um passo a passo em `INSTRUCOES_MEMORIAS.txt`.

## Variáveis de ambiente
Configure na hospedagem as mesmas variáveis que o site atual já utiliza:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Nunca use a chave `service_role` no navegador.

## Publicação
Build command: `npm run build`
Output directory: `dist`

A fotografia da capa está em `public/foto-do-casal.jpg` e, como todo arquivo estático incluído no site, pode ser acessada por URL direta. O conteúdo das tabelas e as fotos adicionadas pelo scrapbook usam políticas privadas no Supabase.

Projeto conectado à Vercel.


Versão de testes — Termo e melhorias do site.
