// Fita de "isolamento" rolando entre a abertura e o acervo.
// Movimento constante = linear (regra da skill). Conteúdo duplicado para o
// laço fechar sem emenda. Leitores de tela leem só uma vez.

const AVISOS = [
  'Não alimente os bugs',
  'Proibido dar F5 nas obras',
  'Exposição em constante manutenção',
  'Funciona na minha máquina',
  'Toda obra é um teste que falhou',
  'Erro 404: artista não encontrado',
]

export function Faixa() {
  const itens = [...AVISOS, ...AVISOS]
  return (
    <div className="faixa">
      <p className="so-leitor">{AVISOS.join('. ')}</p>
      <div className="faixa-trilho" aria-hidden="true">
        {itens.map((t, i) => (
          <span key={i}>{t} ✦</span>
        ))}
      </div>
    </div>
  )
}
