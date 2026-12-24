import type { Definicion } from '../definicion'
import type { MesaDeVoz } from '../voz'
import { CASOS_DE_FLUIDEZ, type CasoDeFluidez } from './casos'
import { guionDeFluidez, RESUMEN_DE_FLUIDEZ } from './guion'
import { HOJA_DE_FLUIDEZ, type HojaDeFluidez } from './hoja'
import { MESA_DE_FLUIDEZ } from './mesa'
import { RETO_DE_FLUIDEZ } from './reto'

export const FLUIDEZ: Definicion<CasoDeFluidez, MesaDeVoz, HojaDeFluidez> = {
  subprueba: 'fluidez',
  casos: CASOS_DE_FLUIDEZ,
  guion: guionDeFluidez,
  mesa: MESA_DE_FLUIDEZ,
  resumen: RESUMEN_DE_FLUIDEZ,
  enBlanco: () => HOJA_DE_FLUIDEZ,
  sinCalificar: (hoja) => ({
    ...hoja,
    lineas: hoja.lineas.map(({ palabra }) => ({ palabra, marca: null })),
  }),
  reto: RETO_DE_FLUIDEZ,
}
