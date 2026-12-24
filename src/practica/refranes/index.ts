import type { Definicion } from '../definicion'
import { CASOS_DE_REFRANES, type CasoDeRefranes } from './casos'
import { guionDeRefranes, RESUMEN_DE_REFRANES, type MesaDeRefranes } from './guion'
import { HOJA_DE_REFRANES, type HojaDeRefranes } from './hoja'
import { MESA_DE_REFRANES } from './mesa'
import { RETO_DE_REFRANES } from './reto'

export const REFRANES_EN_PRACTICA: Definicion<CasoDeRefranes, MesaDeRefranes, HojaDeRefranes> = {
  subprueba: 'refranes',
  casos: CASOS_DE_REFRANES,
  guion: guionDeRefranes,
  mesa: MESA_DE_REFRANES,
  resumen: RESUMEN_DE_REFRANES,
  enBlanco: () => HOJA_DE_REFRANES,
  sinCalificar: (hoja) => ({ ...hoja, puntos: HOJA_DE_REFRANES.puntos }),
  reto: RETO_DE_REFRANES,
}
