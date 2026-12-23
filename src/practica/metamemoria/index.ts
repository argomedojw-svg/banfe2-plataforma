import type { Definicion } from '../definicion'
import type { MesaDeVoz } from '../voz'
import { CASOS_DE_METAMEMORIA, type CasoDeMetamemoria } from './casos'
import { guionDeMetamemoria, RESUMEN_DE_METAMEMORIA } from './guion'
import { HOJA_DE_METAMEMORIA, type HojaDeMetamemoria } from './hoja'
import { MESA_DE_METAMEMORIA } from './mesa'
import { RETO_DE_METAMEMORIA } from './reto'

export const METAMEMORIA: Definicion<CasoDeMetamemoria, MesaDeVoz, HojaDeMetamemoria> = {
  subprueba: 'metamemoria',
  casos: CASOS_DE_METAMEMORIA,
  guion: guionDeMetamemoria,
  mesa: MESA_DE_METAMEMORIA,
  resumen: RESUMEN_DE_METAMEMORIA,
  enBlanco: () => HOJA_DE_METAMEMORIA,
  reto: RETO_DE_METAMEMORIA,
}
