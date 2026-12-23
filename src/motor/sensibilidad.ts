import { corregirB, erratasB } from './erratas'
import type { Columna, GrupoNormativo } from './tipos'

/**
 * Cuántos puntos normalizados mueve, en promedio, un punto natural: lo que sube la columna de
 * la tabla B entre su primera y su última fila, repartido entre los naturales que hay en medio.
 */
export function sensibilidad(grupo: GrupoNormativo, columna: Columna): number {
  const filas = corregirB(grupo.tablaB[columna], erratasB(grupo.id, columna)).flatMap(
    ({ natural, normalizadas: [normalizada], desplazada }) =>
      normalizada === undefined || desplazada ? [] : [{ natural, normalizada }],
  )
  const [primera, ultima] = [filas[0], filas.at(-1)]
  if (!primera || !ultima) throw new Error('La columna de la tabla B está vacía')
  return (ultima.normalizada - primera.normalizada) / (ultima.natural - primera.natural)
}
