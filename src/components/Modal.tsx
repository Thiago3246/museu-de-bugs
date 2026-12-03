// Janela por cima da página. Fecha com Esc ou clicando fora.
// Usa o <dialog> nativo do navegador, que já cuida do foco e do Esc.

import { useEffect, useRef } from 'react'

type Props = {
  aberto: boolean
  titulo: string
  onFechar: () => void
  children: React.ReactNode
}

export function Modal({ aberto, titulo, onFechar, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (aberto && !dialog.open) dialog.showModal()
    if (!aberto && dialog.open) dialog.close()
  }, [aberto])

  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby="modal-titulo"
      onClose={onFechar}
      onClick={(e) => e.target === ref.current && onFechar()}
    >
      <div className="modal-conteudo">
        <header className="modal-topo">
          <h2 id="modal-titulo">{titulo}</h2>
          <button type="button" className="modal-fechar" onClick={onFechar} aria-label="Fechar">
            ✕
          </button>
        </header>
        {aberto && children}
      </div>
    </dialog>
  )
}
