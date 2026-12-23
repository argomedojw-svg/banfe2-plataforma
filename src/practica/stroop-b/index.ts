import type { Definicion } from '../definicion'
import type { CasoDeStroop } from '../stroop/casos'
import { guionDeStroop, type MesaDeStroop } from '../stroop/guion'
import { HOJA_DE_STROOP, resumenDeStroop, type HojaDeStroop } from '../stroop/hoja'
import { RETO_DE_STROOP } from '../stroop/reto'
import { CASOS_DE_STROOP_B } from './casos'
import { MESA_DE_STROOP_B } from './mesa'

export const STROOP_B: Definicion<CasoDeStroop, MesaDeStroop, HojaDeStroop> = {
  subprueba: 'stroop-b',
  casos: CASOS_DE_STROOP_B,
  guion: guionDeStroop,
  mesa: MESA_DE_STROOP_B,
  resumen: resumenDeStroop('B'),
  enBlanco: () => HOJA_DE_STROOP,
  reto: RETO_DE_STROOP,
}
