// Formato de um bug como ele vem do banco (tabela public.bugs).
export type Bug = {
  id: string
  created_at: string
  titulo: string
  descricao: string
  origem: string // app ou jogo onde o bug aconteceu
  gravidade: number // 1 (leve) a 5 (catastrófico)
  imagem_url: string | null
  votos: number
}

// O que o formulário envia para cadastrar um bug novo.
export type NovoBug = {
  titulo: string
  descricao: string
  origem: string
  gravidade: number
}
