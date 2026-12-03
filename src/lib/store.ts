// "Store" é quem conversa com os dados. Existem duas versões com a MESMA
// interface: uma usa o Supabase de verdade e a outra (modo demo) guarda tudo
// no navegador. O resto do app não sabe qual está usando.

import type { Bug, NovoBug } from './types'
import { criarDemoStore } from './demoStore'
import { criarSupabaseStore } from './supabaseStore'

export type Store = {
  modo: 'supabase' | 'demo'
  listar(): Promise<Bug[]>
  cadastrar(dados: NovoBug, imagem: File | null): Promise<Bug>
  /** Lança JaVotouError se este navegador já votou neste bug. */
  votar(bugId: string): Promise<void>
  /** Avisa quando algum bug muda (voto ou cadastro novo). Retorna função para parar. */
  ouvir(aoMudar: () => void): () => void
}

export { JaVotouError } from './errors'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const chave = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const store: Store = url && chave ? criarSupabaseStore(url, chave) : criarDemoStore()
