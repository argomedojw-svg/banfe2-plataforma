import { FICHAS } from '../contenido/fichas'
import type { Bloque, IdSubprueba } from '../contenido/tipos'

type DeTipo<T extends Bloque['tipo']> = Extract<Bloque, { tipo: T }>

/** Lo que hace falta para aplicar una subprueba, sacado de su ficha y con sus fuentes. */
export interface GuionDeAplicacion {
  /** Qué material va en la mesa y cómo se coloca. */
  mesa: readonly DeTipo<'cita'>[]
  /** Lo que se dice, palabra por palabra y en orden. */
  consignas: readonly DeTipo<'consigna'>[]
  /** Lo que el manual manda hacer mientras se aplica. */
  durante: readonly DeTipo<'cita' | 'datos'>[]
  /** Lo que el manual no resuelve o resuelve de dos maneras: se piensa antes, no en el momento. */
  dudas: readonly DeTipo<'silencio' | 'contradiccion'>[]
}

const esDe =
  <T extends Bloque['tipo']>(...tipos: readonly T[]) =>
  (bloque: Bloque): bloque is DeTipo<T> =>
    (tipos as readonly string[]).includes(bloque.tipo)

/** Sin dibujos: las láminas solo se ven en Aprender, nunca como estímulo de aplicación. */
export function guionDe(subprueba: IdSubprueba): GuionDeAplicacion {
  const { pantallas } = FICHAS[subprueba]
  const deLaConsigna = pantallas.filter(({ parte }) => parte === 'consigna')
  const todos = (deEstas: typeof pantallas) =>
    deEstas.flatMap(({ bloques, detalle }) => [...bloques, ...(detalle?.bloques ?? [])])
  return {
    mesa: todos(deLaConsigna.filter(({ id }) => id === 'mesa')).filter(esDe('cita')),
    consignas: todos(pantallas).filter(esDe('consigna')),
    durante: todos(deLaConsigna.filter(({ id }) => id !== 'mesa')).filter(esDe('cita', 'datos')),
    dudas: todos(deLaConsigna).filter(esDe('silencio', 'contradiccion')),
  }
}
