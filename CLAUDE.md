# Museu de Bugs

Trabalho do SENAI (UC de Testes de Sistemas, projeto "Vibe Coders").
Galeria web onde pessoas cadastram bugs bizarros de apps e games (título,
descrição, app/jogo, imagem opcional, gravidade 1 a 5) e votam nos mais
bizarros. A galeria tem um ranking ao vivo.

## Stack (obrigatória)

- React + Vite + TypeScript
- Supabase: banco, storage e API (o SQL está em `supabase/schema.sql`)
- Deploy na Vercel
- Animação com Motion (`motion/react`)
- Nada de backend próprio

Sem `.env`, o app roda em **modo demo**: os dados ficam no `localStorage`
(`src/lib/demoStore.ts`). Com `.env`, usa o Supabase (`src/lib/supabaseStore.ts`).
As duas implementações seguem a mesma interface (`src/lib/store.ts`).

## Direção visual

Cinematográfica: um museu à noite. Fundo quase preto, holofotes, grão de
filme sutil, tipografia grande e editorial, entradas em sequência como na
abertura de um filme. O movimento precisa ter propósito: nunca animar só
por animar.

## Regras

- Funcionar igual de bem em celular (375px) e PC (1440px). Mobile first.
- Respeitar `prefers-reduced-motion` em toda animação.
- Animar só `transform`, `opacity` e `filter`, mantendo 60fps em celular fraco.
- A chave `service_role` NUNCA vai no front nem no GitHub. O `.env` só tem
  `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` e fica no `.gitignore`.
  O RLS fica ligado em todas as tabelas.
- Código simples e comentado em português: cada pessoa do grupo precisa
  conseguir explicar a sua parte.
- Uma tarefa por vez. Mostrar um plano curto antes de codar algo grande.
- Toda validação de formulário fica em `src/lib/validation.ts`, que é a base
  dos casos de teste.
