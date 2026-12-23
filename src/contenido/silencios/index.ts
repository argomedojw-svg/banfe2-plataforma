import { SILENCIOS_DE_CARTAS } from './cartas'
import { SILENCIOS_DE_FLUIDEZ } from './fluidez'
import { SILENCIOS_GENERALES } from './general'
import { SILENCIOS_DE_HANOI } from './hanoi'
import { SILENCIOS_DE_JUEGO } from './juego'
import { SILENCIOS_DE_LABERINTOS } from './laberintos'
import { SILENCIOS_DE_METAMEMORIA } from './metamemoria'
import { SILENCIOS_DE_ORDENAMIENTO } from './ordenamiento'
import { SILENCIOS_DE_REFRANES } from './refranes'
import { SILENCIOS_DE_RESTA } from './resta'
import { SILENCIOS_DE_SEMANTICAS } from './semanticas'
import { SILENCIOS_DE_SENALAMIENTO } from './senalamiento'
import { SILENCIOS_DE_STROOP_A, SILENCIOS_DE_STROOP_B } from './stroop'
import { SILENCIOS_DE_SUMA } from './suma'
import { SILENCIOS_DE_VISOESPACIAL } from './visoespacial'

/** «El manual no lo indica»: cada situación, con su nota didáctica a un clic. */
export const SILENCIOS = {
  ...SILENCIOS_GENERALES,
  ...SILENCIOS_DE_LABERINTOS,
  ...SILENCIOS_DE_SENALAMIENTO,
  ...SILENCIOS_DE_ORDENAMIENTO,
  ...SILENCIOS_DE_RESTA,
  ...SILENCIOS_DE_SUMA,
  ...SILENCIOS_DE_CARTAS,
  ...SILENCIOS_DE_SEMANTICAS,
  ...SILENCIOS_DE_STROOP_A,
  ...SILENCIOS_DE_FLUIDEZ,
  ...SILENCIOS_DE_JUEGO,
  ...SILENCIOS_DE_REFRANES,
  ...SILENCIOS_DE_HANOI,
  ...SILENCIOS_DE_METAMEMORIA,
  ...SILENCIOS_DE_VISOESPACIAL,
  ...SILENCIOS_DE_STROOP_B,
}
