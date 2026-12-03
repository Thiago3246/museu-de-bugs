// Carrega os bugs, guarda o estado (carregando / erro) e recarrega sozinho
// quando alguém vota ou cadastra (ranking ao vivo).

import { useCallback, useEffect, useState } from 'react'
import { store } from '../lib/store'
import type { Bug } from '../lib/types'

export function useBugs() {
  const [bugs, setBugs] = useState<Bug[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState<string | null>(null)

  const recarregar = useCallback(async () => {
    try {
      setBugs(await store.listar())
      setErro(null)
    } catch (e) {
      console.error(e)
      setErro('Não deu para carregar a galeria. Confira sua internet e tente de novo.')
    } finally {
      setCarregando(false)
    }
  }, [])

  useEffect(() => {
    recarregar()
    return store.ouvir(recarregar)
  }, [recarregar])

  // Muda um bug só na tela, antes do banco responder (voto otimista).
  const ajustarLocal = useCallback((id: string, mudar: (b: Bug) => Bug) => {
    setBugs((lista) => lista.map((b) => (b.id === id ? mudar(b) : b)))
  }, [])

  return { bugs, carregando, erro, recarregar, ajustarLocal }
}
