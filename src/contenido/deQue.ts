import { CON_FICHA, subpruebaDe } from './fichas'
import { rutaDeLeccion } from './teoria'
import type { IdSubprueba } from './tipos'

/** De qué habla una tarjeta o una pregunta: de una subprueba o de toda la batería. */
export type DeQue = IdSubprueba | 'general'

export const DE_QUE: readonly DeQue[] = [...CON_FICHA, 'general']

export const nombrarDeQue = (de: DeQue): string =>
  de === 'general' ? 'Toda la batería' : subpruebaDe(de).nombre

/** La pantalla que lo explica: de la ficha o, si es de toda la batería, la lección. */
export const rutaDeEstudio = (de: DeQue, pantalla: string): string =>
  de === 'general' ? rutaDeLeccion(pantalla) : `/aprender/${de}/${pantalla}`
