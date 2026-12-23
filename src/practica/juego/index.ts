import type { Definicion } from '../definicion'
import { CASOS_DE_JUEGO, type CasoDeJuego } from './casos'
import { guionDeJuego, RESUMEN_DE_JUEGO, type MesaDeJuego } from './guion'
import { HOJA_DE_JUEGO, type HojaDeJuego } from './hoja'
import { MESA_DEL_JUEGO } from './mesa'
import { RETO_DE_JUEGO } from './reto'

export const JUEGO: Definicion<CasoDeJuego, MesaDeJuego, HojaDeJuego> = {
  subprueba: 'juego',
  casos: CASOS_DE_JUEGO,
  guion: guionDeJuego,
  mesa: MESA_DEL_JUEGO,
  resumen: RESUMEN_DE_JUEGO,
  enBlanco: () => HOJA_DE_JUEGO,
  reto: RETO_DE_JUEGO,
}
