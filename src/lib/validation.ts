// Todas as regras do formulário ficam aqui. É este arquivo que os casos de
// teste verificam (campo vazio, texto no lugar de número, texto gigante...).
// As mesmas regras existem como CHECK em supabase/schema.sql.

import type { NovoBug } from './types'

export const LIMITES = {
  titulo: { min: 3, max: 80 },
  descricao: { min: 10, max: 500 },
  origem: { min: 2, max: 60 },
  gravidade: { min: 1, max: 5 },
  imagemBytes: 2 * 1024 * 1024, // 2 MB
}

export const TIPOS_IMAGEM = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

// Valores crus do formulário: tudo chega como texto.
export type CamposFormulario = {
  titulo: string
  descricao: string
  origem: string
  gravidade: string
}

export type Erros = Partial<Record<keyof CamposFormulario | 'imagem', string>>

function validarTexto(valor: string, nome: string, min: number, max: number) {
  const limpo = valor.trim()
  if (limpo.length === 0) return `Preencha o campo "${nome}".`
  if (limpo.length < min) return `${nome} precisa de pelo menos ${min} caracteres.`
  if (limpo.length > max) return `${nome} pode ter no máximo ${max} caracteres (tem ${limpo.length}).`
  return undefined
}

export function validarGravidade(valor: string) {
  const limpo = valor.trim()
  if (limpo.length === 0) return 'Escolha a gravidade.'
  // Só aceita número inteiro: "abc", "2.5" e "3e1" são recusados.
  if (!/^\d+$/.test(limpo)) return 'Gravidade precisa ser um número inteiro.'
  const n = Number(limpo)
  if (n < LIMITES.gravidade.min || n > LIMITES.gravidade.max) {
    return `Gravidade vai de ${LIMITES.gravidade.min} a ${LIMITES.gravidade.max}.`
  }
  return undefined
}

export function validarImagem(arquivo: File | null) {
  if (!arquivo) return undefined // imagem é opcional
  if (!TIPOS_IMAGEM.includes(arquivo.type)) return 'Envie uma imagem JPG, PNG, WEBP ou GIF.'
  if (arquivo.size > LIMITES.imagemBytes) return 'A imagem pode ter no máximo 2 MB.'
  return undefined
}

// Valida tudo de uma vez. Se "erros" vier vazio, "dados" está pronto para salvar.
export function validarBug(campos: CamposFormulario, imagem: File | null) {
  const erros: Erros = {}
  const { titulo, descricao, origem } = LIMITES

  const e1 = validarTexto(campos.titulo, 'Título', titulo.min, titulo.max)
  const e2 = validarTexto(campos.descricao, 'Descrição', descricao.min, descricao.max)
  const e3 = validarTexto(campos.origem, 'App ou jogo', origem.min, origem.max)
  const e4 = validarGravidade(campos.gravidade)
  const e5 = validarImagem(imagem)

  if (e1) erros.titulo = e1
  if (e2) erros.descricao = e2
  if (e3) erros.origem = e3
  if (e4) erros.gravidade = e4
  if (e5) erros.imagem = e5

  const dados: NovoBug = {
    titulo: campos.titulo.trim(),
    descricao: campos.descricao.trim(),
    origem: campos.origem.trim(),
    gravidade: Number(campos.gravidade),
  }
  return { erros, dados, valido: Object.keys(erros).length === 0 }
}
