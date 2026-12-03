// Bugs de exemplo do modo demo. São inventados, só para a galeria não começar vazia.
import type { Bug } from './types'

const dias = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString()

export const BUGS_INICIAIS: Bug[] = [
  {
    id: 'demo-1',
    created_at: dias(1),
    titulo: 'O cavalo que subiu a montanha na vertical',
    descricao: 'O cavalo ignorava a gravidade e subia paredões a 90 graus, relinchando calmamente. Ninguém nunca chegou tão rápido ao topo.',
    origem: 'Jogo de mundo aberto',
    gravidade: 2,
    imagem_url: null,
    votos: 41,
  },
  {
    id: 'demo-2',
    created_at: dias(2),
    titulo: 'Calculadora que dizia 0,1 + 0,2 = 0,30000000000000004',
    descricao: 'O app de calculadora mostrava todas as casas decimais do ponto flutuante. Tecnicamente correto, emocionalmente devastador.',
    origem: 'App de calculadora',
    gravidade: 3,
    imagem_url: null,
    votos: 27,
  },
  {
    id: 'demo-3',
    created_at: dias(3),
    titulo: 'NPC em T-pose no meio do casamento',
    descricao: 'Na cena mais emocionante do jogo, o noivo esqueceu de carregar a animação e ficou de braços abertos, flutuando a dois palmos do chão.',
    origem: 'RPG de ação',
    gravidade: 4,
    imagem_url: null,
    votos: 63,
  },
  {
    id: 'demo-4',
    created_at: dias(4),
    titulo: 'Entrega prevista para 31 de fevereiro',
    descricao: 'O app de delivery prometeu entregar a pizza numa data que não existe. A pizza nunca chegou, o que faz sentido.',
    origem: 'App de delivery',
    gravidade: 3,
    imagem_url: null,
    votos: 18,
  },
  {
    id: 'demo-5',
    created_at: dias(5),
    titulo: 'Personagem atravessou o chão e caiu no vazio infinito',
    descricao: 'Ao agachar perto de uma pedra, o personagem atravessou o mapa e ficou caindo para sempre num céu azul sem fim. O cronômetro de queda passou de 2 horas.',
    origem: 'Jogo de plataforma',
    gravidade: 5,
    imagem_url: null,
    votos: 52,
  },
  {
    id: 'demo-6',
    created_at: dias(6),
    titulo: 'Notificação: "Olá, {{nome}}!"',
    descricao: 'O banco mandou uma notificação para todos os clientes esquecendo de trocar a variável do template. Todo mundo virou {{nome}} por um dia.',
    origem: 'App de banco',
    gravidade: 2,
    imagem_url: null,
    votos: 35,
  },
]
