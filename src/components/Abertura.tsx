// Abertura de filme: faixas pretas recolhem, o holofote acende e o título
// sobe linha por linha. Tudo em CSS (index.css) porque roda enquanto a página
// ainda está carregando: CSS no compositor não engasga, JS engasgaria.
// Só o holofote seguindo o mouse usa Motion, e só em aparelho com mouse.

import { useEffect } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react'

type Props = { onExpor: () => void }

export function Abertura({ onExpor }: Props) {
  const reduzir = useReducedMotion()
  const x = useMotionValue(0)
  // Mola: o holofote "persegue" o mouse com peso, como um canhão de luz real.
  const xSuave = useSpring(x, { stiffness: 60, damping: 20, mass: 1 })

  useEffect(() => {
    const temMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    if (!temMouse || reduzir) return
    const mover = (e: PointerEvent) => {
      // desloca no máximo 12% da largura para os lados
      x.set(((e.clientX / window.innerWidth) - 0.5) * window.innerWidth * 0.24)
    }
    window.addEventListener('pointermove', mover, { passive: true })
    return () => window.removeEventListener('pointermove', mover)
  }, [reduzir, x])

  return (
    <section className="abertura" aria-labelledby="titulo-filme">
      <div className="letterbox cima" aria-hidden="true" />
      <div className="letterbox baixo" aria-hidden="true" />

      <motion.div className="holofote" style={{ x: xSuave }} aria-hidden="true" />
      <div className="poca" aria-hidden="true" />

      <div className="abertura-conteudo">
        <p className="sobretitulo">Sala 01 · Exposição permanente</p>

        <h1 id="titulo-filme" className="titulo-filme" aria-label="Os erros mais bizarros já cometidos por software.">
          <span className="linha-mascara">
            <span style={{ '--atraso': '400ms' } as React.CSSProperties}>Os erros mais</span>
          </span>
          <span className="linha-mascara">
            <span style={{ '--atraso': '520ms' } as React.CSSProperties}>
              <em>bizarros</em> já
            </span>
          </span>
          <span className="linha-mascara">
            <span style={{ '--atraso': '620ms' } as React.CSSProperties}>cometidos por software.</span>
          </span>
        </h1>

        <div className="abertura-rodape">
          <p className="abertura-texto">
            Um acervo vivo de bugs de apps e games, enviados e votados pelo público. Entre, olhe de
            perto, vote no mais bizarro. Achou um? Exponha.
          </p>
          <div className="abertura-acoes">
            <button type="button" className="botao primario" onClick={onExpor}>
              Expor um bug <span className="seta" aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      </div>

      <a className="dica-rolagem" href="#acervo">
        Role para entrar
      </a>
    </section>
  )
}
