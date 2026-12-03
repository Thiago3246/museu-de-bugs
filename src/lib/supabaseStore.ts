// Versão de verdade: fala com o Supabase usando a chave pública (anon).
// As regras de segurança ficam no banco (RLS em supabase/schema.sql).

import { createClient } from '@supabase/supabase-js'
import type { Store } from './store'
import type { Bug } from './types'
import { JaVotouError } from './errors'
import { marcarVotado, pegarVoterId } from './voter'

export function criarSupabaseStore(url: string, chave: string): Store {
  const supabase = createClient(url, chave)

  return {
    modo: 'supabase',

    async listar() {
      const { data, error } = await supabase
        .from('bugs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(200)
      if (error) throw error
      return data as Bug[]
    },

    async cadastrar(dados, imagem) {
      let imagem_url: string | null = null

      if (imagem) {
        // Nome aleatório para dois arquivos "print.png" não se sobrescreverem.
        const extensao = imagem.name.split('.').pop()?.toLowerCase() || 'png'
        const caminho = `${crypto.randomUUID()}.${extensao}`
        const envio = await supabase.storage.from('bugs').upload(caminho, imagem, {
          contentType: imagem.type,
        })
        if (envio.error) throw envio.error
        imagem_url = supabase.storage.from('bugs').getPublicUrl(caminho).data.publicUrl
      }

      const { data, error } = await supabase
        .from('bugs')
        .insert({ ...dados, imagem_url })
        .select()
        .single()
      if (error) throw error
      return data as Bug
    },

    async votar(bugId) {
      const { error } = await supabase
        .from('votos')
        .insert({ bug_id: bugId, voter_id: pegarVoterId() })
      // 23505 = violação de UNIQUE: este navegador já votou neste bug.
      if (error?.code === '23505') {
        marcarVotado(bugId)
        throw new JaVotouError()
      }
      if (error) throw error
      marcarVotado(bugId)
    },

    ouvir(aoMudar) {
      const canal = supabase
        .channel('bugs-ao-vivo')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'bugs' }, aoMudar)
        .subscribe()
      return () => {
        supabase.removeChannel(canal)
      }
    },
  }
}
