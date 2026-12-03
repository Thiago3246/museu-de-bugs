// Uma "obra" na parede do museu: moldura iluminada + plaquinha.
// - Entra uma vez quando aparece na tela (whileInView, once).
// - layout: quando a ordem muda (Recentes ↔ Ranking) o card desliza até o
//   lugar novo em vez de teleportar (consistência espacial).
// - layoutId na moldura: ao abrir, ela "voa" até a exposição em tela cheia.

import { motion } from 'motion/react'
import type { Bug } from '../lib/types'
import { EASE_OUT, MOLA_LAYOUT } from '../lib/motion'
import { BotaoVoto } from './BotaoVoto'
import { Gravidade } from './Gravidade'

type Props = {
  bug: Bug
  numero: number // nº da obra no acervo (ordem de chegada)
  posicao?: number // lugar no ranking
  coluna: number // coluna na grade, para o atraso da entrada
  jaVotou: boolean
  votando: boolean
  onVotar: (id: string) => void
  onAbrir: (bug: Bug) => void
}

// Atrasos que encolhem por coluna (0 → 70 → 120ms): onda, não metrônomo.
const ATRASO_COLUNA = [0, 0.07, 0.12]

export function BugCard({ bug, numero, posicao, coluna, jaVotou, votando, onVotar, onAbrir }: Props) {
  return (
    <motion.article
      layout="position"
      className="obra"
      data-gravidade={bug.gravidade}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -80px 0px' }}
      transition={{
        opacity: { duration: 0.6, ease: EASE_OUT, delay: ATRASO_COLUNA[coluna] ?? 0 },
        y: { duration: 0.6, ease: EASE_OUT, delay: ATRASO_COLUNA[coluna] ?? 0 },
        layout: MOLA_LAYOUT,
      }}
    >
      {posicao !== undefined && (
        <span className="posicao" data-lugar={posicao} aria-label={`${posicao}º lugar`}>
          {posicao}
        </span>
      )}

      <motion.div className="moldura" layoutId={`moldura-${bug.id}`} transition={MOLA_LAYOUT}>
        <div className="moldura-tela">
          <ArteDaObra bug={bug} />
        </div>
      </motion.div>

      <div className="placa">
        <p className="placa-numero">
          Obra nº {String(numero).padStart(3, '0')} · {bug.origem}
        </p>
        <h3 className="placa-titulo">
          <button type="button" className="abrir-obra" onClick={() => onAbrir(bug)}>
            {bug.titulo}
          </button>
        </h3>
        <p className="placa-descricao">{bug.descricao}</p>

        <div className="placa-rodape">
          <Gravidade nivel={bug.gravidade} />
          <BotaoVoto
            votos={bug.votos}
            jaVotou={jaVotou}
            votando={votando}
            onVotar={() => onVotar(bug.id)}
          />
        </div>
      </div>
    </motion.article>
  )
}

// Imagem enviada ou, sem imagem, uma "obra abstrata" com o código do erro.
export function ArteDaObra({ bug }: { bug: Bug }) {
  return bug.imagem_url ? (
    <img src={bug.imagem_url} alt={`Print do bug: ${bug.titulo}`} loading="lazy" decoding="async" />
  ) : (
    <div className="arte" data-gravidade={bug.gravidade} aria-hidden="true">
      <span>ERR_{String(bug.gravidade).padStart(2, '0')}</span>
    </div>
  )
}

// Esqueleto com o mesmo tamanho do card real: nada pula ao carregar.
export function BugCardEsqueleto() {
  return (
    <div className="obra obra-esqueleto" aria-hidden="true">
      <div className="moldura" />
      <div className="placa">
        <span className="linha curta" />
        <span className="linha grossa" />
        <span className="linha" />
      </div>
    </div>
  )
}
