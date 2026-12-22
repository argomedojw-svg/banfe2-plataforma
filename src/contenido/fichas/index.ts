import { SUBPRUEBAS } from '../subpruebas'
import type { Ficha, IdSubprueba, Pantalla, Parte } from '../tipos'
import { FICHA_DE_CARTAS } from './cartas'
import { FICHA_DE_LABERINTOS } from './laberintos'

export const FICHAS: Record<IdSubprueba, Ficha> = {
  laberintos: FICHA_DE_LABERINTOS,
  cartas: FICHA_DE_CARTAS,
}

/** Número en el protocolo de las subpruebas que ya tienen ficha y práctica. */
export const NUMERO_DE: Record<IdSubprueba, number> = { laberintos: 1, cartas: 6 }

export const CON_FICHA = Object.keys(FICHAS) as IdSubprueba[]

export function esSubprueba(id: string | undefined): id is IdSubprueba {
  return id !== undefined && Object.hasOwn(FICHAS, id)
}

export function subpruebaDe(id: IdSubprueba) {
  const subprueba = SUBPRUEBAS.find(({ numero }) => numero === NUMERO_DE[id])
  if (!subprueba) throw new Error(`La subprueba ${id} no está en el protocolo`)
  return subprueba
}

export const NOMBRE_DE_PARTE: Record<Parte, string> = {
  teoria: 'Teoría',
  consigna: 'Consigna',
  calificacion: 'Calificación',
}

export function pantallaDe(id: IdSubprueba, pantalla: string | undefined): Pantalla | undefined {
  return FICHAS[id].pantallas.find((una) => una.id === pantalla)
}
