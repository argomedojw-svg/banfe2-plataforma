import { puntosDeRefran, REFRANES, type OpcionDeRefran } from '../../motor'
import type { IdRegla } from '../../contenido/reglas'
import { escribirNumero } from '../../ui/textos'
import type { HojaConTotales, Total } from '../reto'

export type Puntos = 0 | 0.5 | 1

export const VALORES: readonly Puntos[] = [1, 0.5, 0]

export interface HojaDeRefranes extends HojaConTotales {
  /** La letra que se rodeó en cada refrán. */
  elegidas: readonly (OpcionDeRefran | null)[]
  /** La que dijo primero, si cambió: se tacha y se deja legible. */
  tachadas: readonly (OpcionDeRefran | null)[]
  /** Los puntos, al calificar. */
  puntos: readonly (Puntos | null)[]
}

export const NUMEROS: readonly number[] = REFRANES.map((_, i) => i + 1)

export const HOJA_DE_REFRANES: HojaDeRefranes = {
  elegidas: REFRANES.map(() => null),
  tachadas: REFRANES.map(() => null),
  puntos: REFRANES.map(() => null),
  totales: {},
}

/** Cambia un solo refrán de la hoja. */
export function anotarRefran(
  hoja: HojaDeRefranes,
  numero: number,
  { elegida, tachada, puntos }: {
    elegida?: OpcionDeRefran | null
    tachada?: OpcionDeRefran | null
    puntos?: Puntos | null
  },
): HojaDeRefranes {
  const poner = <T,>(lista: readonly T[], valor: T | undefined) =>
    valor === undefined ? lista : lista.map((uno, i) => (i === numero - 1 ? valor : uno))
  return {
    ...hoja,
    elegidas: poner(hoja.elegidas, elegida),
    tachadas: poner(hoja.tachadas, tachada),
    puntos: poner(hoja.puntos, puntos),
  }
}

/** La regla que decide lo que vale una letra: el segundo y el quinto tienen la suya. */
export function reglaDePuntos(numero: number, elegida: OpcionDeRefran): IdRegla {
  const refran = REFRANES[numero - 1]!
  if (refran.cercana === null && !refran.correctas.includes(elegida)) return 'refranes.sin-cercana'
  if (refran.cercana === elegida) return 'refranes.cercanas'
  return refran.correctas.length > 1 ? 'refranes.dos-correctas' : 'refranes.correctas'
}

/** Por qué una letra vale lo que vale. */
export function explicarPuntos(numero: number, elegida: OpcionDeRefran | null): string {
  const refran = REFRANES[numero - 1]!
  if (elegida === null) return 'Quedó sin responder.'
  if (refran.correctas.length > 1 && refran.correctas.includes(elegida)) {
    return `En este refrán el manual da por correctas la ${refran.correctas.join(' y la ')}: vale 1.`
  }
  if (refran.correctas.includes(elegida)) return `La ${elegida} es la correcta: vale 1.`
  if (refran.cercana === elegida) return `La ${elegida} es la más cercana a la correcta: vale 0.5.`
  return refran.cercana === null
    ? `La correcta es la ${refran.correctas[0]!}, y este refrán no tiene ninguna cercana: vale 0.`
    : `No es ni la correcta ni la cercana: vale 0.`
}

/** Los aciertos: los puntos escritos o, si faltan, los que les corresponden a las letras. */
export function totalesDeRefranes({ elegidas, puntos }: HojaDeRefranes): Total[] {
  const debidos = elegidas.map((elegida, i) => puntosDeRefran(i + 1, elegida))
  const suyos = puntos.map((uno, i) => uno ?? debidos[i]!)
  const aciertos = suyos.reduce<number>((suma, uno) => suma + uno, 0)
  const enteros = suyos.filter((uno) => uno === 1).length
  const medios = suyos.filter((uno) => uno === 0.5).length
  const quinto = suyos[4]
  return [
    {
      clave: 'aciertos',
      rotulo: 'Aciertos',
      valor: aciertos,
      regla: 'refranes.correctas',
      porque: `${suyos.map(escribirNumero).join(' + ')} = ${escribirNumero(aciertos)}.`,
      trampas: [
        ...(medios > 0
          ? [
              {
                valor: enteros,
                regla: 'refranes.cercanas',
                porque: 'Solo sumaste las correctas. Las cercanas valen medio punto.',
              } as const,
              {
                valor: enteros + medios,
                regla: 'refranes.cercanas',
                porque: 'Diste un punto entero a las cercanas. Valen medio.',
              } as const,
            ]
          : []),
        ...(elegidas[1] !== null && suyos[1] === 0
          ? [
              {
                valor: aciertos + 0.5,
                regla: 'refranes.sin-cercana',
                porque: 'Diste medio punto en el segundo, que no tiene opción cercana.',
              } as const,
            ]
          : []),
        ...(quinto === 1
          ? [
              {
                valor: aciertos - 0.5,
                regla: 'refranes.dos-correctas',
                porque: 'Diste medio punto en el quinto. La a y la b valen un punto entero.',
              } as const,
            ]
          : []),
      ],
    },
  ]
}
