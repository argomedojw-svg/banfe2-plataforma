import type { Definicion } from '../definicion'
import { HOJA_SIN_ENSAYOS, type HojaDeEnsayos } from '../ensayos'
import type { MesaDeLamina1 } from '../figuras'
import { CASOS_DE_VISOESPACIAL, type CasoDeVisoespacial } from './casos'
import { guionDeVisoespacial, RESUMEN_DE_VISOESPACIAL } from './guion'
import { MESA_DE_VISOESPACIAL } from './mesa'
import { RETO_DE_VISOESPACIAL } from './reto'

export const VISOESPACIAL: Definicion<CasoDeVisoespacial, MesaDeLamina1, HojaDeEnsayos> = {
  subprueba: 'visoespacial',
  casos: CASOS_DE_VISOESPACIAL,
  guion: guionDeVisoespacial,
  mesa: MESA_DE_VISOESPACIAL,
  resumen: RESUMEN_DE_VISOESPACIAL,
  enBlanco: () => HOJA_SIN_ENSAYOS,
  reto: RETO_DE_VISOESPACIAL,
}
