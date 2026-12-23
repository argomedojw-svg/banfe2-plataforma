import type { Definicion } from '../definicion'
import type { CasoDeSerie } from '../series/casos'
import { HOJA_DE_SERIE, resumenDeSerie, type HojaDeSerie } from '../series/hoja'
import type { MesaDeVoz } from '../voz'
import { CASOS_DE_SUMA } from './casos'
import { guionDeSuma } from './guion'
import { MESA_DE_SUMA } from './mesa'
import { RETO_DE_SUMA } from './reto'

export const SUMA: Definicion<CasoDeSerie, MesaDeVoz, HojaDeSerie> = {
  subprueba: 'suma',
  casos: CASOS_DE_SUMA,
  guion: guionDeSuma,
  mesa: MESA_DE_SUMA,
  resumen: resumenDeSerie('suma'),
  enBlanco: () => HOJA_DE_SERIE,
  reto: RETO_DE_SUMA,
}
