import { ENSAYOS_POR_LISTA, LISTAS, ordenar, type NumeroDeLista } from '../../motor'
import { ORDENAMIENTO } from '../../practica/ordenamiento'
import type { Totales } from '../../practica/reto'
import { LoQueSeOye } from './LoQueSeOye'
import { PieDeHoja } from './PieDeHoja'
import { TablasDeEnsayos, type GrupoDeEnsayos } from './TablaDeEnsayos'
import { crearTaller } from './taller'

export function listaDelProtocolo(lista: NumeroDeLista, totales?: Totales): GrupoDeEnsayos {
  const orden = ordenar(LISTAS[lista])
  return {
    numero: lista,
    titulo: `Lista ${lista}`,
    filas: LISTAS[lista].map((nombre) => ({ nombre, impreso: orden.indexOf(nombre) + 1 })),
    ensayos: ENSAYOS_POR_LISTA,
    pie: totales && (
      <PieDeHoja
        rotulo={`Lista ${lista}`}
        casillas={[
          [`ensayo-${lista}`, 'N.º de ensayo'],
          [`orden-${lista}`, 'Errores de orden'],
          [`perseveraciones-${lista}`, 'Perseveraciones'],
          [`intrusiones-${lista}`, 'Intrusiones'],
        ]}
        totales={totales}
      />
    ),
  }
}

export const TALLER_DE_ORDENAMIENTO = crearTaller(ORDENAMIENTO, {
  Mesa: LoQueSeOye,
  seCierra: true,
  Hoja: ({ hoja, alAnotar, mesa }) => (
    <TablasDeEnsayos
      grupos={([1, 2, 3] as const).map((lista) => listaDelProtocolo(lista, hoja.totales))}
      hoja={hoja}
      alAnotar={alAnotar}
      oido={mesa?.dice ?? []}
      ajeno="Palabra que no está en la lista"
    />
  ),
})
