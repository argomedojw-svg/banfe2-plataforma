import { DATOS } from '../datos'

/** Un número por bloque, del 1 al 5. */
export type PorBloque = readonly [number, number, number, number, number]

export interface CalificacionJuego {
  cartas: number
  puntosGanados: number
  puntosDeCastigo: number
  puntuacionTotal: number
  /** Sin redondear. `null` si no se tomó ninguna carta. */
  porcentajeDeRiesgo: number | null
}

const sumar = (valores: readonly number[]) => valores.reduce((suma, valor) => suma + valor, 0)

/** Califica con los conteos de cartas y castigos (cap. 4, «Juego de cartas»). */
export function calificarJuego(cartas: PorBloque, castigos: PorBloque): CalificacionJuego {
  const { bloques } = DATOS.juego_cartas
  cartas.forEach((tomadas, i) => {
    const conCastigo = castigos[i] ?? 0
    if (conCastigo > tomadas) {
      throw new RangeError(
        `Bloque ${i + 1}: hay ${conCastigo} castigos y solo ${tomadas} cartas tomadas`,
      )
    }
  })

  const total = sumar(cartas)
  const puntosGanados = sumar(bloques.map(({ puntos }, i) => puntos * (cartas[i] ?? 0)))
  const puntosDeCastigo = sumar(bloques.map(({ castigo }, i) => -castigo * (castigos[i] ?? 0)))
  return {
    cartas: total,
    puntosGanados,
    puntosDeCastigo,
    puntuacionTotal: puntosGanados - puntosDeCastigo,
    // Son de riesgo las cartas de 4 y de 5 puntos.
    porcentajeDeRiesgo: total === 0 ? null : (100 * (cartas[3] + cartas[4])) / total,
  }
}
