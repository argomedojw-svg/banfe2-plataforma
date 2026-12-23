import type { IdSubprueba } from '../tipos'
import { REGLAS_DE_CARTAS } from './cartas'
import { REGLAS_DE_FLUIDEZ } from './fluidez'
import { REGLAS_DE_HANOI } from './hanoi'
import { REGLAS_DE_JUEGO } from './juego'
import { REGLAS_DE_LABERINTOS } from './laberintos'
import { REGLAS_DE_METAMEMORIA } from './metamemoria'
import { REGLAS_DE_ORDENAMIENTO } from './ordenamiento'
import { REGLAS_DE_REFRANES } from './refranes'
import { REGLAS_DE_RESTA } from './resta'
import { REGLAS_DE_SEMANTICAS } from './semanticas'
import { REGLAS_DE_SENALAMIENTO } from './senalamiento'
import { REGLAS_DE_STROOP_A, REGLAS_DE_STROOP_B } from './stroop'
import { REGLAS_DE_SUMA } from './suma'
import { REGLAS_DE_VISOESPACIAL } from './visoespacial'

/**
 * Las reglas que se practican. Cada decisión de un caso apunta a una de estas: de ahí salen la
 * corrección, el enlace a la ficha y el registro de errores frecuentes.
 */
export const REGLAS = {
  ...REGLAS_DE_LABERINTOS,
  ...REGLAS_DE_SENALAMIENTO,
  ...REGLAS_DE_ORDENAMIENTO,
  ...REGLAS_DE_RESTA,
  ...REGLAS_DE_SUMA,
  ...REGLAS_DE_CARTAS,
  ...REGLAS_DE_SEMANTICAS,
  ...REGLAS_DE_STROOP_A,
  ...REGLAS_DE_FLUIDEZ,
  ...REGLAS_DE_JUEGO,
  ...REGLAS_DE_REFRANES,
  ...REGLAS_DE_HANOI,
  ...REGLAS_DE_METAMEMORIA,
  ...REGLAS_DE_VISOESPACIAL,
  ...REGLAS_DE_STROOP_B,
}

export type IdRegla = keyof typeof REGLAS

/** La subprueba va en el nombre de la regla: «laberintos.mitad». */
export function subpruebaDeRegla(regla: IdRegla): IdSubprueba {
  return regla.slice(0, regla.indexOf('.')) as IdSubprueba
}

export function reglasDe(subprueba: IdSubprueba): IdRegla[] {
  return (Object.keys(REGLAS) as IdRegla[]).filter((id) => subpruebaDeRegla(id) === subprueba)
}
