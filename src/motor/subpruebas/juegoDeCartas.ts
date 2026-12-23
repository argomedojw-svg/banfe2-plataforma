import { DATOS } from '../datos'

/** Un número por bloque, del 1 al 5. */
export type PorBloque = readonly [number, number, number, number, number]

/** El bloque lleva el valor de sus cartas. */
export type BloqueDePuntos = 1 | 2 | 3 | 4 | 5

export const BLOQUES: readonly BloqueDePuntos[] = [1, 2, 3, 4, 5]

/** Las cartas de puntos de cada bloque, y las de castigo que tienen enfrente. */
export const CARTAS_POR_BLOQUE = 18

/** Las que dice el manual. La tabla del protocolo solo trae 50. */
export const CASILLAS_DEL_JUEGO = 54

/** Cinco minutos, con cualquier edad. */
export const LIMITE_DEL_JUEGO = 300

/** Los puntos que quita un castigo de ese bloque, sin signo. */
export function castigoDeBloque(bloque: BloqueDePuntos): number {
  return -DATOS.juego_cartas.bloques[bloque - 1]!.castigo
}

export interface Jugada {
  bloque: BloqueDePuntos
  /** Qué número hace entre las de su bloque. */
  posicion: number
  /** Lo que dice la carta de enfrente: 0, o los puntos que quita, sin signo. */
  castigo: number
}

/**
 * Descubre el castigo de cada elección, en el orden en que salen las cartas. La del bloque 4,
 * posición 18, es dudosa en los datos: se da por un 0 mientras no se diga otra cosa.
 */
export function jugar(
  elegidas: readonly BloqueDePuntos[],
  { ultimaDelCuatro = 0 }: { ultimaDelCuatro?: 0 | 8 } = {},
): Jugada[] {
  const tomadas = new Map<BloqueDePuntos, number>()
  return elegidas.map((bloque) => {
    const posicion = (tomadas.get(bloque) ?? 0) + 1
    if (posicion > CARTAS_POR_BLOQUE) {
      throw new RangeError(`Bloque ${bloque}: solo tiene ${CARTAS_POR_BLOQUE} cartas`)
    }
    tomadas.set(bloque, posicion)
    if (bloque === 4 && posicion === CARTAS_POR_BLOQUE) {
      return { bloque, posicion, castigo: ultimaDelCuatro }
    }
    const hayCastigo = DATOS.juego_cartas.bloques[bloque - 1]!.secuencia[posicion - 1] === 1
    return { bloque, posicion, castigo: hayCastigo ? castigoDeBloque(bloque) : 0 }
  })
}

/** Cuántas cartas y cuántos castigos hay de cada bloque en la tabla del protocolo. */
export function contarJugadas(
  casillas: readonly { bloque: BloqueDePuntos; castigo: number | boolean }[],
): { cartas: PorBloque; castigos: PorBloque } {
  const contar = (incluir: (casilla: (typeof casillas)[number]) => boolean) =>
    BLOQUES.map(
      (bloque) => casillas.filter((una) => una.bloque === bloque && incluir(una)).length,
    ) as unknown as PorBloque
  return { cartas: contar(() => true), castigos: contar(({ castigo }) => Boolean(castigo)) }
}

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
  cartas.forEach((tomadas, i) => {
    const conCastigo = castigos[i] ?? 0
    if (conCastigo > tomadas) {
      throw new RangeError(
        `Bloque ${i + 1}: hay ${conCastigo} castigos y solo ${tomadas} cartas tomadas`,
      )
    }
  })

  const total = sumar(cartas)
  const puntosGanados = sumar(BLOQUES.map((bloque, i) => bloque * cartas[i]!))
  const puntosDeCastigo = sumar(BLOQUES.map((bloque, i) => castigoDeBloque(bloque) * castigos[i]!))
  return {
    cartas: total,
    puntosGanados,
    puntosDeCastigo,
    puntuacionTotal: puntosGanados - puntosDeCastigo,
    // Son de riesgo las cartas de 4 y de 5 puntos.
    porcentajeDeRiesgo: total === 0 ? null : (100 * (cartas[3] + cartas[4])) / total,
  }
}
