// Tela principal: cabeçalho, abertura, galeria/ranking e cadastro.

import { useMemo, useState } from 'react'
import { BugCard, BugCardEsqueleto } from './components/BugCard'
import { BugForm } from './components/BugForm'
import { Modal } from './components/Modal'
import { useBugs } from './hooks/useBugs'
import { JaVotouError, store } from './lib/store'
import { pegarVotados } from './lib/voter'

type Ordem = 'recentes' | 'ranking'

export default function App() {
  const { bugs, carregando, erro, recarregar } = useBugs()
  const [ordem, setOrdem] = useState<Ordem>('recentes')
  const [formAberto, setFormAberto] = useState(false)
  const [votados, setVotados] = useState(pegarVotados)
  const [votando, setVotando] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)

  // Ranking = mais votos primeiro; empate fica com o mais antigo na frente.
  const lista = useMemo(() => {
    if (ordem === 'recentes') return bugs
    return [...bugs].sort((a, b) => b.votos - a.votos || a.created_at.localeCompare(b.created_at))
  }, [bugs, ordem])

  function avisar(texto: string) {
    setAviso(texto)
    window.setTimeout(() => setAviso((atual) => (atual === texto ? null : atual)), 3500)
  }

  async function votar(id: string) {
    setVotando(id)
    try {
      await store.votar(id)
      setVotados(pegarVotados())
      await recarregar()
    } catch (e) {
      if (e instanceof JaVotouError) {
        setVotados(pegarVotados())
        avisar(e.message)
      } else {
        console.error(e)
        avisar('Não deu para registrar o voto. Tente de novo.')
      }
    } finally {
      setVotando(null)
    }
  }

  return (
    <>
      <header className="topo">
        <a className="marca" href="/" aria-label="Museu de Bugs, início">
          <span className="marca-ponto" aria-hidden="true" />
          Museu de Bugs
        </a>
        {store.modo === 'demo' && (
          <span className="selo-demo" title="Sem Supabase configurado: os dados ficam só neste navegador.">
            modo demo
          </span>
        )}
      </header>

      <main>
        <section className="abertura">
          <p className="abertura-sobretitulo">Exposição permanente</p>
          <h1>
            Os erros mais <em>bizarros</em> já cometidos por software.
          </h1>
          <p className="abertura-texto">
            Uma galeria de bugs de apps e games, enviados e votados pelo público. Achou um? Exponha.
          </p>
          <button type="button" className="botao primario grande" onClick={() => setFormAberto(true)}>
            Expor um bug
          </button>
        </section>

        <section className="galeria" aria-labelledby="galeria-titulo">
          <div className="galeria-topo">
            <h2 id="galeria-titulo">{ordem === 'recentes' ? 'Acervo' : 'Ranking do bizarro'}</h2>
            <div className="alternador" role="tablist" aria-label="Ordem da galeria">
              <button role="tab" aria-selected={ordem === 'recentes'} onClick={() => setOrdem('recentes')}>
                Recentes
              </button>
              <button role="tab" aria-selected={ordem === 'ranking'} onClick={() => setOrdem('ranking')}>
                Mais votados
              </button>
            </div>
          </div>

          {erro && (
            <div className="estado" role="alert">
              <p>{erro}</p>
              <button className="botao fantasma" onClick={recarregar}>
                Tentar de novo
              </button>
            </div>
          )}

          {!erro && !carregando && lista.length === 0 && (
            <div className="estado">
              <p>O museu ainda está vazio. Seja a primeira obra.</p>
              <button className="botao primario" onClick={() => setFormAberto(true)}>
                Expor um bug
              </button>
            </div>
          )}

          <div className="grade" aria-busy={carregando}>
            {carregando
              ? Array.from({ length: 6 }, (_, i) => <BugCardEsqueleto key={i} />)
              : lista.map((bug, i) => (
                  <BugCard
                    key={bug.id}
                    bug={bug}
                    posicao={ordem === 'ranking' ? i + 1 : undefined}
                    jaVotou={votados.has(bug.id)}
                    votando={votando === bug.id}
                    onVotar={votar}
                  />
                ))}
          </div>
        </section>
      </main>

      <footer className="rodape">
        <p>Museu de Bugs · Projeto Vibe Coders · SENAI</p>
      </footer>

      <Modal aberto={formAberto} titulo="Expor um bug" onFechar={() => setFormAberto(false)}>
        <BugForm
          onCancelar={() => setFormAberto(false)}
          onCadastrado={() => {
            setFormAberto(false)
            setOrdem('recentes')
            avisar('Bug exposto no museu!')
            recarregar()
          }}
        />
      </Modal>

      <div className="aviso-area" aria-live="polite">
        {aviso && <div className="aviso">{aviso}</div>}
      </div>
    </>
  )
}
