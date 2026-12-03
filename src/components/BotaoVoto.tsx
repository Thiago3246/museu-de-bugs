// Voto: a estrela dá um "pulo" e solta 6 faíscas no momento do clique.
// O número sobe na hora (voto otimista em App.tsx).
// Propósito: feedback. Acontece poucas vezes por visita, então cabe um toque
// de prazer, mas curto (faíscas terminam em ~450ms) e nunca bloqueia nada.

import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useState } from 'react'
import { EASE_OUT } from '../lib/motion'

type Props = {
  votos: number
  jaVotou: boolean
  votando: boolean
  onVotar: () => void
}

const FAISCAS = [0, 60, 120, 180, 240, 300]

export function BotaoVoto({ votos, jaVotou, votando, onVotar }: Props) {
  const reduzir = useReducedMotion()
  // Conta cliques para tocar a explosão de novo a cada voto.
  const [explosao, setExplosao] = useState(0)

  return (
    <button
      type="button"
      className={`voto ${jaVotou ? 'votado' : ''}`}
      onClick={(e) => {
        e.stopPropagation()
        setExplosao((n) => n + 1) // no clique: é o feedback de "ouvi você"
        onVotar()
      }}
      disabled={jaVotou || votando}
      aria-pressed={jaVotou}
      aria-label={jaVotou ? `Você votou. ${votos} votos` : `Votar como bizarro. ${votos} votos`}
    >
      <span className="voto-estrela" aria-hidden="true">
        <motion.svg
          viewBox="0 0 24 24"
          key={`estrela-${explosao}`}
          initial={explosao && !reduzir ? { scale: 0.7 } : false}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', duration: 0.45, bounce: 0.5 }}
        >
          <path
            d="M12 2.8l2.75 5.95 6.5.72-4.85 4.4 1.35 6.4L12 17.02 6.25 20.27l1.35-6.4L2.75 9.47l6.5-.72z"
            fill={jaVotou ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </motion.svg>

        {/* Faíscas: aterrissam junto com o fim do pulo da estrela */}
        {explosao > 0 &&
          !reduzir &&
          FAISCAS.map((angulo, i) => (
            <motion.span
              key={`${explosao}-${angulo}`}
              className="faisca"
              style={{ rotate: angulo }}
              initial={{ x: 6, scaleX: 0, opacity: 1 }}
              animate={{ x: [6, 14, 18], scaleX: [0, 1, 0], opacity: [1, 1, 0] }}
              transition={{ duration: 0.45, delay: i % 2 ? 0.04 : 0, ease: EASE_OUT, times: [0, 0.5, 1] }}
            />
          ))}
      </span>

      {/* Número rola para cima quando muda. initial={false}: não anima ao carregar. */}
      <span className="voto-numero">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={votos}
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '-100%', opacity: 0 }}
            transition={{ duration: 0.25, ease: EASE_OUT }}
          >
            {votos}
          </motion.span>
        </AnimatePresence>
      </span>
    </button>
  )
}
