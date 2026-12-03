// A obra em destaque. A moldura do card "voa" até aqui (mesmo layoutId) e o
// texto aparece logo depois, sobreposto ao fim do voo (Overlap, não fila).
// No celular vira tela cheia que fecha puxando a imagem/alça para baixo.

import { useEffect, useRef } from 'react'
import { motion, useDragControls, type PanInfo } from 'motion/react'
import type { Bug } from '../lib/types'
import { EASE_OUT, MOLA_GESTO, MOLA_LAYOUT } from '../lib/motion'
import { ArteDaObra } from './BugCard'
import { BotaoVoto } from './BotaoVoto'
import { Gravidade } from './Gravidade'

type Props = {
  bug: Bug
  numero: number
  jaVotou: boolean
  votando: boolean
  onVotar: (id: string) => void
  onFechar: () => void
}

const formatarData = (iso: string) =>
  new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })

export function Exposicao({ bug, numero, jaVotou, votando, onVotar, onFechar }: Props) {
  const arrasto = useDragControls()
  const fecharRef = useRef<HTMLButtonElement>(null)

  // Foco vai para o "fechar" ao abrir e volta para quem abriu ao fechar.
  // Esc fecha. A página de trás não rola enquanto a exposição está aberta.
  useEffect(() => {
    const anterior = document.activeElement as HTMLElement | null
    fecharRef.current?.focus({ preventScroll: true })
    document.body.classList.add('travado')
    const aoTeclar = (e: KeyboardEvent) => e.key === 'Escape' && onFechar()
    window.addEventListener('keydown', aoTeclar)
    return () => {
      window.removeEventListener('keydown', aoTeclar)
      document.body.classList.remove('travado')
      anterior?.focus({ preventScroll: true })
    }
  }, [onFechar])

  // Fecha num puxão forte OU depois de arrastar bastante (receita drag-to-dismiss).
  function aoSoltar(_: unknown, info: PanInfo) {
    if (info.offset.y > 140 || info.velocity.y > 600) onFechar()
  }

  return (
    <>
      <motion.div
        className="expo-fundo"
        onClick={onFechar}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3, ease: EASE_OUT }}
      />
      <div className="expo">
        <motion.div
          className="expo-painel"
          role="dialog"
          aria-modal="true"
          aria-labelledby="expo-titulo"
          drag="y"
          dragControls={arrasto}
          dragListener={false}
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={{ top: 0.04, bottom: 0.6 }}
          dragTransition={{ bounceStiffness: 400, bounceDamping: 30 }}
          onDragEnd={aoSoltar}
          transition={MOLA_GESTO}
        >
          <span className="alca" aria-hidden="true" onPointerDown={(e) => arrasto.start(e)} />

          <motion.div
            className="expo-imagem"
            layoutId={`moldura-${bug.id}`}
            transition={MOLA_LAYOUT}
            onPointerDown={(e) => {
              // Só arrasta no celular (no PC a imagem é só imagem).
              if (window.matchMedia('(max-width: 859px)').matches) arrasto.start(e)
            }}
          >
            <div className="moldura-tela">
              <ArteDaObra bug={bug} />
            </div>
          </motion.div>

          <motion.div
            className="expo-texto"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE_OUT, delay: 0.12 } }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
          >
            <p className="placa-numero">
              Obra nº {String(numero).padStart(3, '0')} · {bug.origem}
            </p>
            <h2 id="expo-titulo">{bug.titulo}</h2>
            <p>{bug.descricao}</p>

            <dl className="expo-ficha" data-gravidade={bug.gravidade}>
              <dt>Gravidade</dt>
              <dd>
                <Gravidade nivel={bug.gravidade} />
              </dd>
              <dt>Exposta em</dt>
              <dd>{formatarData(bug.created_at)}</dd>
              <dt>Origem</dt>
              <dd>{bug.origem}</dd>
            </dl>

            <div className="expo-acoes">
              <BotaoVoto
                votos={bug.votos}
                jaVotou={jaVotou}
                votando={votando}
                onVotar={() => onVotar(bug.id)}
              />
              <button type="button" className="botao fantasma" onClick={onFechar}>
                Voltar ao acervo
              </button>
            </div>
          </motion.div>

          <motion.button
            ref={fecharRef}
            type="button"
            className="expo-fechar"
            onClick={onFechar}
            aria-label="Fechar obra"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { delay: 0.12, duration: 0.3 } }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
          >
            ✕
          </motion.button>
        </motion.div>
      </div>
    </>
  )
}
