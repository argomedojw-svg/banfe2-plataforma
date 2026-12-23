import type { Definicion } from '../definicion'
import { CASOS_DE_HANOI, type CasoDeHanoi } from './casos'
import { guionDeHanoi, RESUMEN_DE_HANOI, type MesaDeHanoi } from './guion'
import { HOJA_DE_HANOI, type HojaDeHanoi } from './hoja'
import { MESA_DE_HANOI } from './mesa'
import { RETO_DE_HANOI } from './reto'

export const HANOI: Definicion<CasoDeHanoi, MesaDeHanoi, HojaDeHanoi> = {
  subprueba: 'hanoi',
  casos: CASOS_DE_HANOI,
  guion: guionDeHanoi,
  mesa: MESA_DE_HANOI,
  resumen: RESUMEN_DE_HANOI,
  enBlanco: () => HOJA_DE_HANOI,
  reto: RETO_DE_HANOI,
}
