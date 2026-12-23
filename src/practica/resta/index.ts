import type { Definicion } from '../definicion'
import type { CasoDeSerie } from '../series/casos'
import { HOJA_DE_SERIE, type HojaDeSerie } from '../series/hoja'
import type { MesaDeVoz } from '../voz'
import { CASOS_DE_RESTA } from './casos'
import { guionDeResta, RESUMEN_DE_RESTA } from './guion'
import { MESA_DE_RESTA } from './mesa'
import { RETO_DE_RESTA } from './reto'

export const RESTA: Definicion<CasoDeSerie, MesaDeVoz, HojaDeSerie> = {
  subprueba: 'resta',
  casos: CASOS_DE_RESTA,
  guion: guionDeResta,
  mesa: MESA_DE_RESTA,
  resumen: RESUMEN_DE_RESTA,
  enBlanco: () => HOJA_DE_SERIE,
  reto: RETO_DE_RESTA,
}
