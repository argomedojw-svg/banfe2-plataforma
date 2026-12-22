import { CITAS_DE_CARTAS } from './cartas'
import { CITAS_GENERALES } from './generales'
import { CITAS_DE_LABERINTOS } from './laberintos'

/**
 * Todo lo que la aplicación presenta como palabras del manual está en estas tablas, y en
 * ningún otro sitio. La prueba de fidelidad las busca una por una en el Word.
 */
export const CITAS = {
  ...CITAS_GENERALES,
  ...CITAS_DE_LABERINTOS,
  ...CITAS_DE_CARTAS,
}

export type IdCita = keyof typeof CITAS
