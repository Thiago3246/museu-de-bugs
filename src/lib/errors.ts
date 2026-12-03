// Erro lançado quando o mesmo navegador tenta votar duas vezes no mesmo bug.
export class JaVotouError extends Error {
  constructor() {
    super('Você já votou neste bug.')
  }
}
