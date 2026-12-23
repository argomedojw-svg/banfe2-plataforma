import type { Definicion } from '../definicion'
import type { MesaDeLamina1 } from '../figuras'
import {
  CASOS_DE_SENALAMIENTO,
  HOJA_DE_SENALAMIENTO,
  type CasoDeSenalamiento,
  type HojaDeSenalamiento,
} from './casos'
import { guionDeSenalamiento, RESUMEN_DE_SENALAMIENTO } from './guion'
import { MESA_DE_SENALAMIENTO } from './mesa'
import { RETO_DE_SENALAMIENTO } from './reto'

export const SENALAMIENTO: Definicion<CasoDeSenalamiento, MesaDeLamina1, HojaDeSenalamiento> = {
  subprueba: 'senalamiento',
  casos: CASOS_DE_SENALAMIENTO,
  guion: guionDeSenalamiento,
  mesa: MESA_DE_SENALAMIENTO,
  resumen: RESUMEN_DE_SENALAMIENTO,
  enBlanco: () => HOJA_DE_SENALAMIENTO,
  reto: RETO_DE_SENALAMIENTO,
}
