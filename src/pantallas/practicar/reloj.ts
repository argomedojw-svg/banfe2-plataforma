import { useEffect, useState } from 'react'

interface Marcha {
  /** Hora del equipo y segundo simulado en que empezó este tramo. */
  hora: number
  segundo: number
  velocidad: number
}

const leer = ({ hora, segundo, velocidad }: Marcha) =>
  segundo + ((performance.now() - hora) / 1000) * velocidad

/**
 * El tiempo de la persona ficticia, que puede correr más deprisa que el real. Se calcula con la
 * hora y no contando avisos: si la pestaña se queda atrás, al volver marca lo que debe.
 */
export function useRelojSimulado() {
  const [marcha, setMarcha] = useState<Marcha | null>(null)
  const [segundo, setSegundo] = useState(0)

  useEffect(() => {
    if (!marcha) return
    let pedido = requestAnimationFrame(function dibujar() {
      setSegundo(leer(marcha))
      pedido = requestAnimationFrame(dibujar)
    })
    return () => cancelAnimationFrame(pedido)
  }, [marcha])

  return {
    segundo,
    corre: marcha !== null,
    /** El segundo exacto, sin esperar al siguiente dibujo. */
    ahora: () => (marcha ? leer(marcha) : segundo),
    empezar: (velocidad: number) => setMarcha({ hora: performance.now(), segundo: 0, velocidad }),
    cambiarVelocidad(velocidad: number) {
      if (marcha) setMarcha({ hora: performance.now(), segundo: leer(marcha), velocidad })
    },
    parar() {
      if (marcha) setSegundo(leer(marcha))
      setMarcha(null)
    },
  }
}
