import { SUBPRUEBAS } from '../subpruebas'
import type { Ficha, IdSubprueba, Pantalla, Parte } from '../tipos'
import { FICHA_DE_CARTAS } from './cartas'
import { FICHA_DE_FLUIDEZ } from './fluidez'
import { FICHA_DE_HANOI } from './hanoi'
import { FICHA_DE_JUEGO } from './juego'
import { FICHA_DE_LABERINTOS } from './laberintos'
import { FICHA_DE_METAMEMORIA } from './metamemoria'
import { FICHA_DE_ORDENAMIENTO } from './ordenamiento'
import { FICHA_DE_REFRANES } from './refranes'
import { FICHA_DE_RESTA } from './resta'
import { FICHA_DE_SEMANTICAS } from './semanticas'
import { FICHA_DE_SENALAMIENTO } from './senalamiento'
import { FICHA_DE_STROOP_A, FICHA_DE_STROOP_B } from './stroop'
import { FICHA_DE_SUMA } from './suma'
import { FICHA_DE_VISOESPACIAL } from './visoespacial'

/** En el orden del protocolo: así se listan en todas partes. */
export const FICHAS: Record<IdSubprueba, Ficha> = {
  laberintos: FICHA_DE_LABERINTOS,
  senalamiento: FICHA_DE_SENALAMIENTO,
  ordenamiento: FICHA_DE_ORDENAMIENTO,
  resta: FICHA_DE_RESTA,
  suma: FICHA_DE_SUMA,
  cartas: FICHA_DE_CARTAS,
  semanticas: FICHA_DE_SEMANTICAS,
  'stroop-a': FICHA_DE_STROOP_A,
  fluidez: FICHA_DE_FLUIDEZ,
  juego: FICHA_DE_JUEGO,
  refranes: FICHA_DE_REFRANES,
  hanoi: FICHA_DE_HANOI,
  metamemoria: FICHA_DE_METAMEMORIA,
  visoespacial: FICHA_DE_VISOESPACIAL,
  'stroop-b': FICHA_DE_STROOP_B,
}

export const CON_FICHA = Object.keys(FICHAS) as IdSubprueba[]

export function esSubprueba(id: string | undefined): id is IdSubprueba {
  return id !== undefined && Object.hasOwn(FICHAS, id)
}

export function subpruebaDe(id: IdSubprueba) {
  const subprueba = SUBPRUEBAS.find((una) => una.id === id)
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
