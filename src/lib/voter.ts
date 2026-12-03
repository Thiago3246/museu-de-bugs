// Identidade anônima do visitante: um id aleatório guardado no navegador.
// Serve para o banco impedir dois votos do mesmo navegador no mesmo bug.

const CHAVE_ID = 'museu:voter-id'
const CHAVE_VOTADOS = 'museu:votados'

export function pegarVoterId() {
  let id = localStorage.getItem(CHAVE_ID)
  if (!id) {
    id = crypto.randomUUID()
    localStorage.setItem(CHAVE_ID, id)
  }
  return id
}

// Lista de bugs em que este navegador já votou (para pintar o botão).
export function pegarVotados(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(CHAVE_VOTADOS) ?? '[]'))
  } catch {
    return new Set()
  }
}

export function marcarVotado(bugId: string) {
  const votados = pegarVotados()
  votados.add(bugId)
  localStorage.setItem(CHAVE_VOTADOS, JSON.stringify([...votados]))
}
