# Museu de Bugs

Galeria web dos bugs mais bizarros de apps e games, enviados e votados pelo
público. Projeto do SENAI (UC de Testes de Sistemas, "Vibe Coders").

## Stack

- **React + Vite + TypeScript**: front-end
- **Supabase**: banco PostgreSQL, storage de imagens e ranking ao vivo (Realtime)
- **Motion**: animações
- **Vercel**: deploy

## Como rodar

```bash
npm install
npm run dev
```

Sem configurar nada, o site abre em **modo demo**: os dados ficam salvos só
no seu navegador.

## Ligar no Supabase

1. Crie um projeto em supabase.com.
2. Abra **SQL Editor**, cole o conteúdo de `supabase/schema.sql` e clique em **Run**.
3. Copie `.env.example` para `.env` e preencha com os dados de
   **Project Settings > API** (`Project URL` e a chave `anon public`).
4. Rode `npm run dev` de novo. O selo "modo demo" some.

> A chave `service_role` **nunca** vai no `.env` do front nem no GitHub.

## Deploy na Vercel

Importe o repositório na Vercel e adicione as variáveis `VITE_SUPABASE_URL`
e `VITE_SUPABASE_ANON_KEY` em **Settings > Environment Variables**.

## Estrutura

| Pasta/arquivo | O que tem |
|---|---|
| `src/lib/validation.ts` | Regras do formulário (base dos casos de teste) |
| `src/lib/store.ts` | Escolhe entre Supabase e modo demo |
| `src/lib/supabaseStore.ts` | Conversa com o Supabase |
| `src/lib/demoStore.ts` | Modo demo (localStorage) |
| `src/components/` | Card, formulário, modal |
| `supabase/schema.sql` | Tabelas, segurança (RLS), storage e realtime |
