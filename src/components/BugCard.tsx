// Uma "obra" da galeria: imagem (ou arte gerada), título, origem e voto.

import type { Bug } from '../lib/types'
import { Gravidade } from './Gravidade'

type Props = {
  bug: Bug
  posicao?: number // aparece no modo ranking
  jaVotou: boolean
  votando: boolean
  onVotar: (id: string) => void
}

export function BugCard({ bug, posicao, jaVotou, votando, onVotar }: Props) {
  return (
    <article className="card" data-gravidade={bug.gravidade}>
      <div className="card-moldura">
        {bug.imagem_url ? (
          <img src={bug.imagem_url} alt={`Print do bug: ${bug.titulo}`} loading="lazy" decoding="async" />
        ) : (
          // Sem imagem: uma "obra abstrata" com o código de erro do bug.
          <div className="card-arte" aria-hidden="true">
            <span>ERR_{String(bug.gravidade).padStart(2, '0')}</span>
          </div>
        )}
        {posicao !== undefined && <span className="card-posicao">#{posicao}</span>}
      </div>

      <div className="card-corpo">
        <p className="card-origem">{bug.origem}</p>
        <h3 className="card-titulo">{bug.titulo}</h3>
        <p className="card-descricao">{bug.descricao}</p>

        <div className="card-rodape">
          <Gravidade nivel={bug.gravidade} />
          <button
            type="button"
            className={`voto ${jaVotou ? 'votado' : ''}`}
            onClick={() => onVotar(bug.id)}
            disabled={jaVotou || votando}
            aria-pressed={jaVotou}
            aria-label={jaVotou ? `Você votou. ${bug.votos} votos` : `Votar como bizarro. ${bug.votos} votos`}
          >
            <span aria-hidden="true">{jaVotou ? '★' : '☆'}</span>
            <span className="voto-numero">{bug.votos}</span>
          </button>
        </div>
      </div>
    </article>
  )
}

// Esqueleto do card com o mesmo tamanho do real, para nada pular ao carregar.
export function BugCardEsqueleto() {
  return (
    <div className="card card-esqueleto" aria-hidden="true">
      <div className="card-moldura" />
      <div className="card-corpo">
        <span className="linha curta" />
        <span className="linha" />
        <span className="linha" />
        <span className="linha media" />
      </div>
    </div>
  )
}
