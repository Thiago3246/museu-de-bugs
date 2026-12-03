// Mostra a gravidade (1 a 5) como cinco barrinhas, igual sinal de celular.

const ROTULOS = ['', 'Leve', 'Chato', 'Grave', 'Bizarro', 'Catastrófico']

export function Gravidade({ nivel }: { nivel: number }) {
  return (
    <span className="gravidade" data-nivel={nivel} aria-label={`Gravidade ${nivel} de 5: ${ROTULOS[nivel]}`}>
      <span className="gravidade-barras" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((n) => (
          <span key={n} className={n <= nivel ? 'on' : ''} />
        ))}
      </span>
      <span className="gravidade-rotulo">{ROTULOS[nivel]}</span>
    </span>
  )
}
