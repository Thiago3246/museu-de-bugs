// Abas Recentes / Mais votados. A pílula clara desliza até a aba escolhida
// (layoutId) em vez de piscar: mostra de onde veio e para onde foi.

import { motion } from 'motion/react'
import { MOLA_LAYOUT } from '../lib/motion'

type Opcao<T extends string> = { valor: T; rotulo: string }

type Props<T extends string> = {
  opcoes: Opcao<T>[]
  valor: T
  onMudar: (valor: T) => void
  rotulo: string
}

export function Alternador<T extends string>({ opcoes, valor, onMudar, rotulo }: Props<T>) {
  return (
    <div className="alternador" role="tablist" aria-label={rotulo}>
      {opcoes.map((o) => (
        <button
          key={o.valor}
          type="button"
          role="tab"
          aria-selected={o.valor === valor}
          onClick={() => onMudar(o.valor)}
        >
          {o.valor === valor && (
            <motion.span layoutId="alternador-pilula" className="alternador-pilula" transition={MOLA_LAYOUT} />
          )}
          <span className="alternador-rotulo">{o.rotulo}</span>
        </button>
      ))}
    </div>
  )
}
