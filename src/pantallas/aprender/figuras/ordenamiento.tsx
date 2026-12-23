import { HOJA_SIN_ENSAYOS } from '../../../practica/ensayos'
import { listaDelProtocolo } from '../../subpruebas/ordenamiento'
import { TablasDeEnsayos } from '../../subpruebas/TablaDeEnsayos'

const LISTAS_IMPRESAS = ([1, 2, 3] as const).map((lista) => ({
  ...listaDelProtocolo(lista),
  ensayos: 0,
}))

/** El ejemplo del capítulo 4. En los ensayos 3 y 4, «Carro» va en el lugar 3 y no en el 2. */
const EJEMPLO_DEL_MANUAL = {
  '3-1': ['Bata', 'Carro', 'Dedo', 'Gota'],
  '3-2': ['Ajo', 'Carro', 'Bata', 'Dado'],
  '3-3': ['Ajo', 'Bata', 'Carro', 'Dado', 'Feo', 'Edad'],
  '3-4': ['Ajo', 'Bata', 'Carro', 'Dado', 'Edad', 'Feo', 'Gota'],
}

const TOTALES_DEL_MANUAL = {
  'ensayo-3': 4,
  'orden-3': 2,
  'perseveraciones-3': 0,
  'intrusiones-3': 1,
}

export const FIGURAS_DE_ORDENAMIENTO = {
  'listas-de-palabras': () => (
    <div className="tres-listas">
      <TablasDeEnsayos grupos={LISTAS_IMPRESAS} hoja={HOJA_SIN_ENSAYOS} ajeno="" />
    </div>
  ),
  'ordenamiento-ejemplo': () => (
    <TablasDeEnsayos
      grupos={[listaDelProtocolo(3, TOTALES_DEL_MANUAL)]}
      hoja={{ ...HOJA_SIN_ENSAYOS, ensayos: EJEMPLO_DEL_MANUAL }}
      ajeno=""
    />
  ),
}
