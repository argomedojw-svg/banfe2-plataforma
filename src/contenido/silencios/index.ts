import { SILENCIOS_DE_CARTAS } from './cartas'
import { SILENCIOS_DE_LABERINTOS } from './laberintos'
import { SILENCIOS_DE_ORDENAMIENTO } from './ordenamiento'
import { SILENCIOS_DE_RESTA } from './resta'
import { SILENCIOS_DE_SENALAMIENTO } from './senalamiento'
import { SILENCIOS_DE_STROOP_A, SILENCIOS_DE_STROOP_B } from './stroop'
import { SILENCIOS_DE_SUMA } from './suma'
import { SILENCIOS_DE_VISOESPACIAL } from './visoespacial'

/** «El manual no lo indica»: cada situación, con su nota didáctica a un clic. */
export const SILENCIOS = {
  ...SILENCIOS_DE_LABERINTOS,
  ...SILENCIOS_DE_SENALAMIENTO,
  ...SILENCIOS_DE_ORDENAMIENTO,
  ...SILENCIOS_DE_RESTA,
  ...SILENCIOS_DE_SUMA,
  ...SILENCIOS_DE_CARTAS,
  ...SILENCIOS_DE_STROOP_A,
  ...SILENCIOS_DE_VISOESPACIAL,
  ...SILENCIOS_DE_STROOP_B,
}
