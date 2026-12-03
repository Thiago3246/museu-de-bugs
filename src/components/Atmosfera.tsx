// Grão de filme e vinheta por cima de tudo. Puro CSS (index.css): roda no
// compositor, não pesa no celular e não recebe clique.
export function Atmosfera() {
  return (
    <>
      <div className="grao" aria-hidden="true" />
      <div className="vinheta" aria-hidden="true" />
    </>
  )
}
