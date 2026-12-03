// Formulário de cadastro. A validação de verdade fica em lib/validation.ts;
// aqui só mostramos os erros embaixo de cada campo.

import { useState, type FormEvent } from 'react'
import { store } from '../lib/store'
import type { Bug } from '../lib/types'
import { LIMITES, TIPOS_IMAGEM, validarBug, type CamposFormulario, type Erros } from '../lib/validation'

const VAZIO: CamposFormulario = { titulo: '', descricao: '', origem: '', gravidade: '' }

type Props = {
  onCadastrado: (bug: Bug) => void
  onCancelar: () => void
}

export function BugForm({ onCadastrado, onCancelar }: Props) {
  const [campos, setCampos] = useState<CamposFormulario>(VAZIO)
  const [imagem, setImagem] = useState<File | null>(null)
  const [erros, setErros] = useState<Erros>({})
  const [enviando, setEnviando] = useState(false)
  const [erroEnvio, setErroEnvio] = useState<string | null>(null)

  function mudar(campo: keyof CamposFormulario, valor: string) {
    setCampos((c) => ({ ...c, [campo]: valor }))
    // Apaga o erro do campo assim que a pessoa começa a corrigir.
    if (erros[campo]) setErros((e) => ({ ...e, [campo]: undefined }))
  }

  async function enviar(e: FormEvent) {
    e.preventDefault()
    const resultado = validarBug(campos, imagem)
    setErros(resultado.erros)
    if (!resultado.valido) {
      // Leva o foco para o primeiro campo com erro (acessibilidade).
      const primeiro = Object.keys(resultado.erros)[0]
      document.getElementById(`campo-${primeiro}`)?.focus()
      return
    }

    setEnviando(true)
    setErroEnvio(null)
    try {
      const bug = await store.cadastrar(resultado.dados, imagem)
      onCadastrado(bug)
    } catch (err) {
      console.error(err)
      setErroEnvio('Não foi possível salvar. Tente de novo em instantes.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <form className="form" onSubmit={enviar} noValidate>
      <Campo id="titulo" rotulo="Título do bug" erro={erros.titulo} contador={[campos.titulo.trim().length, LIMITES.titulo.max]}>
        <input
          id="campo-titulo"
          value={campos.titulo}
          onChange={(e) => mudar('titulo', e.target.value)}
          placeholder="Ex.: O cavalo que subiu a parede"
          autoComplete="off"
          aria-invalid={!!erros.titulo}
          aria-describedby="erro-titulo"
        />
      </Campo>

      <Campo id="origem" rotulo="Em qual app ou jogo?" erro={erros.origem}>
        <input
          id="campo-origem"
          value={campos.origem}
          onChange={(e) => mudar('origem', e.target.value)}
          placeholder="Ex.: Jogo de corrida, app do banco..."
          autoComplete="off"
          aria-invalid={!!erros.origem}
          aria-describedby="erro-origem"
        />
      </Campo>

      <Campo id="descricao" rotulo="O que aconteceu?" erro={erros.descricao} contador={[campos.descricao.trim().length, LIMITES.descricao.max]}>
        <textarea
          id="campo-descricao"
          value={campos.descricao}
          onChange={(e) => mudar('descricao', e.target.value)}
          placeholder="Conte o bug como se fosse a plaquinha de uma obra no museu."
          rows={4}
          aria-invalid={!!erros.descricao}
          aria-describedby="erro-descricao"
        />
      </Campo>

      <Campo id="gravidade" rotulo="Gravidade (1 a 5)" erro={erros.gravidade}>
        <input
          id="campo-gravidade"
          value={campos.gravidade}
          onChange={(e) => mudar('gravidade', e.target.value)}
          inputMode="numeric"
          placeholder="1 = leve · 5 = catastrófico"
          autoComplete="off"
          aria-invalid={!!erros.gravidade}
          aria-describedby="erro-gravidade"
        />
      </Campo>

      <Campo id="imagem" rotulo="Print do bug (opcional, até 2 MB)" erro={erros.imagem}>
        <input
          id="campo-imagem"
          type="file"
          accept={TIPOS_IMAGEM.join(',')}
          onChange={(e) => {
            setImagem(e.target.files?.[0] ?? null)
            setErros((er) => ({ ...er, imagem: undefined }))
          }}
          aria-invalid={!!erros.imagem}
          aria-describedby="erro-imagem"
        />
      </Campo>

      {erroEnvio && <p className="form-erro-envio" role="alert">{erroEnvio}</p>}

      <div className="form-acoes">
        <button type="button" className="botao fantasma" onClick={onCancelar} disabled={enviando}>
          Cancelar
        </button>
        <button type="submit" className="botao primario" disabled={enviando}>
          {enviando ? 'Expondo…' : 'Expor no museu'}
        </button>
      </div>
    </form>
  )
}

type CampoProps = {
  id: string
  rotulo: string
  erro?: string
  contador?: [number, number]
  children: React.ReactNode
}

function Campo({ id, rotulo, erro, contador, children }: CampoProps) {
  return (
    <div className={`campo ${erro ? 'com-erro' : ''}`}>
      <div className="campo-topo">
        <label htmlFor={`campo-${id}`}>{rotulo}</label>
        {contador && (
          <span className={`contador ${contador[0] > contador[1] ? 'estourou' : ''}`}>
            {contador[0]}/{contador[1]}
          </span>
        )}
      </div>
      {children}
      <p id={`erro-${id}`} className="campo-erro" role={erro ? 'alert' : undefined}>
        {erro ?? ''}
      </p>
    </div>
  )
}
