import { LIMITE_DE_SEMANTICAS } from '../../motor'
import type { Definicion } from '../definicion'
import type { MesaDeLamina3 } from './animales'
import { CASOS_DE_SEMANTICAS, type CasoDeSemanticas } from './casos'
import { guionDeSemanticas, RESUMEN_DE_SEMANTICAS } from './guion'
import { HOJA_DE_SEMANTICAS, transcribirGrupo, type HojaDeSemanticas } from './hoja'
import { MESA_DE_SEMANTICAS } from './mesa'
import { RETO_DE_SEMANTICAS } from './reto'

export const SEMANTICAS: Definicion<CasoDeSemanticas, MesaDeLamina3, HojaDeSemanticas> = {
  subprueba: 'semanticas',
  casos: CASOS_DE_SEMANTICAS,
  guion: guionDeSemanticas,
  mesa: MESA_DE_SEMANTICAS,
  resumen: RESUMEN_DE_SEMANTICAS,
  enBlanco: () => HOJA_DE_SEMANTICAS,
  sinCalificar: (hoja, { grupos }) => ({
    ...hoja,
    grupos: hoja.grupos.map((_, i) => transcribirGrupo(grupos[i]!, LIMITE_DE_SEMANTICAS)),
  }),
  reto: RETO_DE_SEMANTICAS,
}
