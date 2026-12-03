// Tela principal: abertura de filme, faixa, acervo (galeria/ranking),
// exposição da obra e formulário de cadastro.

import { useCallback, useEffect, useMemo, useState } from 'react'
import { AnimatePresence, LayoutGroup } from 'motion/react'
import { Abertura } from './components/Abertura'
import { Alternador } from './components/Alternador'
import { Atmosfera } from './components/Atmosfera'
import { Aviso } from './components/Aviso'
import { BugCard, BugCardEsqueleto } from './components/BugCard'
import { BugForm } from './components/BugForm'
import { Exposicao } from './components/Exposicao'
import { Faixa } from './components/Faixa'
import { Modal } from './components/Modal'
import { useBugs } from './hooks/useBugs'
import { JaVotouError, store } from './lib/store'
import type { Bug } from './lib/types'
import { pegarVotados } from './lib/voter'

type Ordem = 'recentes' | 'ranking'

// Quantas colunas a grade tem agora (mesmos pontos de quebra do CSS).
function useColunas() {
  const calcular = () => (window.innerWidth >= 1024 ? 3 : window.innerWidth >= 640 ? 2 : 1)
  const [colunas, setColunas] = useState(calcular)
  useEffect(() => {
    const aoMudar = () => setColunas(calcular())
    window.addEventListener('resize', aoMudar)
    return () => window.removeEventListener('resize', aoMudar)
  }, [])
  return colunas
}

export default function App() {
  const { bugs, carregando, erro, recarregar, ajustarLocal } = useBugs()
  const [ordem, setOrdem] = useState<Ordem>('recentes')
  const [formAberto, setFormAberto] = useState(false)
  const [aberturasForm, setAberturasForm] = useState(0) // recria o form limpo a cada abertura
  const [votados, setVotados] = useState(pegarVotados)
  const [votando, setVotando] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [obraAbertaId, setObraAbertaId] = useState<string | null>(null)
  const colunas = useColunas()

  // Nº da obra = ordem de chegada ao acervo (a mais antiga é a nº 001).
  const numeros = useMemo(() => {
    const porData = [...bugs].sort((a, b) => a.created_at.localeCompare(b.created_at))
    return new Map(porData.map((b, i) => [b.id, i + 1]))
  }, [bugs])

  // Ranking = mais votos primeiro; empate fica com a obra mais antiga.
  const lista = useMemo(() => {
    if (ordem === 'recentes') return bugs
    return [...bugs].sort((a, b) => b.votos - a.votos || a.created_at.localeCompare(b.created_at))
  }, [bugs, ordem])

  const obraAberta = bugs.find((b) => b.id === obraAbertaId) ?? null

  function avisar(texto: string) {
    setAviso(texto)
    window.setTimeout(() => setAviso((atual) => (atual === texto ? null : atual)), 3200)
  }

  function abrirForm() {
    setAberturasForm((n) => n + 1)
    setFormAberto(true)
  }

  const fecharObra = useCallback(() => setObraAbertaId(null), [])

  // Voto otimista: a tela reage no clique (feedback imediato) e o banco
  // confirma depois. Se o banco recusar, recarrega e a tela volta ao certo.
  async function votar(id: string) {
    setVotando(id)
    setVotados((v) => new Set(v).add(id))
    ajustarLocal(id, (b) => ({ ...b, votos: b.votos + 1 }))
    try {
      await store.votar(id)
    } catch (e) {
      if (e instanceof JaVotouError) {
        avisar(e.message)
      } else {
        console.error(e)
        avisar('Não deu para registrar o voto. Tente de novo.')
      }
    } finally {
      setVotados(pegarVotados())
      await recarregar()
      setVotando(null)
    }
  }

  return (
    <>
      <Atmosfera />

      <header className="topo">
        <a className="marca" href="#" aria-label="Museu de Bugs, início">
          <span className="marca-ponto" aria-hidden="true" />
          Museu de Bugs
        </a>
        <div className="topo-direita">
          {store.modo === 'demo' ? (
            <span className="selo demo" title="Sem Supabase configurado: os dados ficam só neste navegador.">
              modo demo
            </span>
          ) : (
            <span className="selo">{bugs.length} {bugs.length === 1 ? 'obra' : 'obras'}</span>
          )}
        </div>
      </header>

      <main>
        <Abertura onExpor={abrirForm} />
        <Faixa />

        <section id="acervo" className="galeria" aria-labelledby="galeria-titulo">
          <div className="galeria-topo">
            <h2 id="galeria-titulo" className="galeria-titulo">
              <small>{ordem === 'recentes' ? 'Chegadas recentes' : 'Votação do público'}</small>
              {ordem === 'recentes' ? 'O acervo' : 'Ranking do bizarro'}
            </h2>
            <Alternador
              rotulo="Ordem do acervo"
              valor={ordem}
              onMudar={setOrdem}
              opcoes={[
                { valor: 'recentes', rotulo: 'Recentes' },
                { valor: 'ranking', rotulo: 'Mais votados' },
              ]}
            />
          </div>

          {erro && (
            <div className="estado-erro" role="alert">
              <p>{erro}</p>
              <button className="botao fantasma" onClick={recarregar}>
                Tentar de novo
              </button>
            </div>
          )}

          {!erro && !carregando && lista.length === 0 && (
            <div className="sala-vazia">
              <div className="pedestal" aria-hidden="true" />
              <h3>A sala ainda está vazia.</h3>
              <p>Todo museu começa com uma obra. Seja a primeira.</p>
              <button className="botao primario" onClick={abrirForm}>
                Expor o primeiro bug <span className="seta" aria-hidden="true">→</span>
              </button>
            </div>
          )}

          <LayoutGroup>
            <div className="grade" aria-busy={carregando}>
              {carregando
                ? Array.from({ length: colunas * 2 }, (_, i) => <BugCardEsqueleto key={i} />)
                : lista.map((bug, i) => (
                    <BugCard
                      key={bug.id}
                      bug={bug}
                      numero={numeros.get(bug.id) ?? 0}
                      posicao={ordem === 'ranking' ? i + 1 : undefined}
                      coluna={i % colunas}
                      jaVotou={votados.has(bug.id)}
                      votando={votando === bug.id}
                      onVotar={votar}
                      onAbrir={(b: Bug) => setObraAbertaId(b.id)}
                    />
                  ))}
            </div>

            <AnimatePresence>
              {obraAberta && (
                <Exposicao
                  key={obraAberta.id}
                  bug={obraAberta}
                  numero={numeros.get(obraAberta.id) ?? 0}
                  jaVotou={votados.has(obraAberta.id)}
                  votando={votando === obraAberta.id}
                  onVotar={votar}
                  onFechar={fecharObra}
                />
              )}
            </AnimatePresence>
          </LayoutGroup>
        </section>
      </main>

      <footer className="creditos">
        <strong>Fim.</strong>
        <p>Museu de Bugs · Projeto Vibe Coders · SENAI</p>
        <p>Nenhum bug foi corrigido durante esta exposição</p>
      </footer>

      <Modal
        aberto={formAberto}
        sobretitulo="Nova aquisição"
        titulo="Expor um bug"
        onFechar={() => setFormAberto(false)}
      >
        <BugForm
          key={aberturasForm}
          onCancelar={() => setFormAberto(false)}
          onCadastrado={() => {
            setFormAberto(false)
            setOrdem('recentes')
            avisar('Obra exposta no museu!')
            recarregar()
            document.getElementById('acervo')?.scrollIntoView() // suave via CSS (respeita reduzir movimento)
          }}
        />
      </Modal>

      <Aviso texto={aviso} />
    </>
  )
}
