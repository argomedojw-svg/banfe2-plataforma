import { CITAS_DE_CARTAS } from './cartas'
import { CITAS_DE_FLUIDEZ } from './fluidez'
import { CITAS_GENERALES } from './generales'
import { CITAS_DE_HANOI } from './hanoi'
import { CITAS_DE_JUEGO } from './juego'
import { CITAS_DE_LABERINTOS } from './laberintos'
import { CITAS_DE_METAMEMORIA } from './metamemoria'
import { CITAS_DE_ORDENAMIENTO } from './ordenamiento'
import { CITAS_DE_REFRANES } from './refranes'
import { CITAS_DE_RESTA } from './resta'
import { CITAS_DE_SEMANTICAS } from './semanticas'
import { CITAS_DE_SENALAMIENTO } from './senalamiento'
import { CITAS_DE_STROOP_A, CITAS_DE_STROOP_B } from './stroop'
import { CITAS_DE_SUMA } from './suma'
import { CITAS_DE_TEORIA } from './teoria'
import { CITAS_DE_VISOESPACIAL } from './visoespacial'

/**
 * Todo lo que la aplicación presenta como palabras del manual está en estas tablas, y en
 * ningún otro sitio. La prueba de fidelidad las busca una por una en el Word.
 */
export const CITAS = {
  ...CITAS_GENERALES,
  ...CITAS_DE_TEORIA,
  ...CITAS_DE_LABERINTOS,
  ...CITAS_DE_SENALAMIENTO,
  ...CITAS_DE_ORDENAMIENTO,
  ...CITAS_DE_RESTA,
  ...CITAS_DE_SUMA,
  ...CITAS_DE_CARTAS,
  ...CITAS_DE_SEMANTICAS,
  ...CITAS_DE_STROOP_A,
  ...CITAS_DE_FLUIDEZ,
  ...CITAS_DE_JUEGO,
  ...CITAS_DE_REFRANES,
  ...CITAS_DE_HANOI,
  ...CITAS_DE_METAMEMORIA,
  ...CITAS_DE_VISOESPACIAL,
  ...CITAS_DE_STROOP_B,
}

export type IdCita = keyof typeof CITAS
