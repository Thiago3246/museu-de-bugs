// Aviso curto (toast). Entra por baixo e sai por baixo (sai como entrou).
// ease, ~400ms: mais calmo que o resto da UI, como o Sonner.

import { AnimatePresence, motion } from 'motion/react'

export function Aviso({ texto }: { texto: string | null }) {
  return (
    <div className="aviso-area" aria-live="polite">
      <AnimatePresence>
        {texto && (
          <motion.div
            key={texto}
            className="aviso"
            initial={{ opacity: 0, y: '100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '100%' }}
            transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }} // = CSS "ease"
          >
            {texto}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
