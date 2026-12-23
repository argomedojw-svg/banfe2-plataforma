import type { Definicion } from '../definicion'
import { HOJA_SIN_ENSAYOS, type HojaDeEnsayos } from '../ensayos'
import type { MesaDeVoz } from '../voz'
import { CASOS_DE_ORDENAMIENTO, type CasoDeOrdenamiento } from './casos'
import { guionDeOrdenamiento, RESUMEN_DE_ORDENAMIENTO } from './guion'
import { MESA_DE_ORDENAMIENTO } from './mesa'
import { RETO_DE_ORDENAMIENTO } from './reto'

export const ORDENAMIENTO: Definicion<CasoDeOrdenamiento, MesaDeVoz, HojaDeEnsayos> = {
  subprueba: 'ordenamiento',
  casos: CASOS_DE_ORDENAMIENTO,
  guion: guionDeOrdenamiento,
  mesa: MESA_DE_ORDENAMIENTO,
  resumen: RESUMEN_DE_ORDENAMIENTO,
  enBlanco: () => HOJA_SIN_ENSAYOS,
  reto: RETO_DE_ORDENAMIENTO,
}
