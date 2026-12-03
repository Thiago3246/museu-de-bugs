// MODO DEMO: sem Supabase configurado, os bugs ficam no localStorage.
// Bom para desenvolver e apresentar sem internet. Cada navegador tem os seus.

import type { Store } from './store'
import type { Bug } from './types'
import { JaVotouError } from './errors'
import { marcarVotado, pegarVotados } from './voter'
import { BUGS_INICIAIS } from './seed'

const CHAVE = 'museu:demo-bugs'

function ler(): Bug[] {
  const salvo = localStorage.getItem(CHAVE)
  if (!salvo) {
    localStorage.setItem(CHAVE, JSON.stringify(BUGS_INICIAIS))
    return [...BUGS_INICIAIS]
  }
  try {
    return JSON.parse(salvo)
  } catch {
    return [...BUGS_INICIAIS]
  }
}

function gravar(bugs: Bug[]) {
  localStorage.setItem(CHAVE, JSON.stringify(bugs))
  window.dispatchEvent(new Event('museu:mudou'))
}

// Reduz a imagem para no máximo 800px e transforma em texto (data URL),
// senão o localStorage (limite ~5 MB) enche rápido.
async function imagemParaDataUrl(arquivo: File): Promise<string> {
  const bitmap = await createImageBitmap(arquivo)
  const escala = Math.min(1, 800 / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * escala)
  canvas.height = Math.round(bitmap.height * escala)
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', 0.8)
}

// Espera um pouco para imitar a internet e mostrar os estados de carregando.
const atraso = (ms: number) => new Promise((r) => setTimeout(r, ms))

export function criarDemoStore(): Store {
  return {
    modo: 'demo',

    async listar() {
      await atraso(350)
      return ler()
    },

    async cadastrar(dados, imagem) {
      await atraso(500)
      const bug: Bug = {
        ...dados,
        id: crypto.randomUUID(),
        created_at: new Date().toISOString(),
        imagem_url: imagem ? await imagemParaDataUrl(imagem) : null,
        votos: 0,
      }
      gravar([bug, ...ler()])
      return bug
    },

    async votar(bugId) {
      await atraso(200)
      if (pegarVotados().has(bugId)) throw new JaVotouError()
      gravar(ler().map((b) => (b.id === bugId ? { ...b, votos: b.votos + 1 } : b)))
      marcarVotado(bugId)
    },

    ouvir(aoMudar) {
      // "storage" dispara quando OUTRA aba muda os dados.
      const aoStorage = (e: StorageEvent) => e.key === CHAVE && aoMudar()
      window.addEventListener('storage', aoStorage)
      window.addEventListener('museu:mudou', aoMudar)
      return () => {
        window.removeEventListener('storage', aoStorage)
        window.removeEventListener('museu:mudou', aoMudar)
      }
    },
  }
}
