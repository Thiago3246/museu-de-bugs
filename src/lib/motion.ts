// Curvas e molas compartilhadas, as mesmas de index.css (--ease-out etc.).
// Um lugar só para o "sotaque" do movimento do site inteiro.

export const EASE_OUT = [0.23, 1, 0.32, 1] as const
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const
export const EASE_DRAWER = [0.32, 0.72, 0, 1] as const

// Mola sem quique para coisas que se movem na tela (reordenar, indicador).
export const MOLA_LAYOUT = { type: 'spring', duration: 0.5, bounce: 0 } as const

// Mola com quique leve: só para gestos (soltar a exposição arrastada).
export const MOLA_GESTO = { type: 'spring', duration: 0.5, bounce: 0.2 } as const
