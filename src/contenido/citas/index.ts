import { CITAS_DE_CARTAS } from './cartas'
import { CITAS_GENERALES } from './generales'
import { CITAS_DE_LABERINTOS } from './laberintos'
import { CITAS_DE_ORDENAMIENTO } from './ordenamiento'
import { CITAS_DE_SENALAMIENTO } from './senalamiento'
import { CITAS_DE_VISOESPACIAL } from './visoespacial'

/**
 * Todo lo que la aplicación presenta como palabras del manual está en estas tablas, y en
 * ningún otro sitio. La prueba de fidelidad las busca una por una en el Word.
 */
export const CITAS = {
  ...CITAS_GENERALES,
  ...CITAS_DE_LABERINTOS,
  ...CITAS_DE_SENALAMIENTO,
  ...CITAS_DE_ORDENAMIENTO,
  ...CITAS_DE_CARTAS,
  ...CITAS_DE_VISOESPACIAL,
}

export type IdCita = keyof typeof CITAS
