/** Una fila de la hoja de registro de laberintos. */
export interface FilaDeLaberinto {
  /** El protocolo tiene esta columna, pero ninguna tabla la califica. */
  toca: number
  atraviesa: number
  sinSalida: number
  /** Desde «Comience». `null` si no lo resolvió antes del límite. */
  segundos: number | null
}

export interface CalificacionLaberintos {
  /** Cuántos resolvió: son los únicos que cuentan. */
  resueltos: number
  atravesar: number
  sinSalida: number
  /** Promedio sin redondear. */
  tiempo: number
}

/**
 * Suma los errores y promedia el tiempo (cap. 4, «Laberintos», Calificación). Los laberintos
 * sin resolver quedan fuera de las dos cosas: «la calificación total se realiza con los
 * laberintos que haya resuelto».
 *
 * Si no resolvió ninguno devuelve `null`: cero errores sería la mejor puntuación posible, y
 * el manual no indica cuál corresponde.
 */
export function calificarLaberintos(
  filas: readonly FilaDeLaberinto[],
): CalificacionLaberintos | null {
  const tiempos = filas.flatMap(({ segundos }) => (segundos === null ? [] : [segundos]))
  if (tiempos.length === 0) return null
  const sumar = (columna: 'atraviesa' | 'sinSalida') =>
    filas.reduce((suma, fila) => suma + (fila.segundos === null ? 0 : fila[columna]), 0)
  return {
    resueltos: tiempos.length,
    atravesar: sumar('atraviesa'),
    sinSalida: sumar('sinSalida'),
    tiempo: tiempos.reduce((suma, segundos) => suma + segundos, 0) / tiempos.length,
  }
}

/**
 * Entrar a un camino sin salida es error «cuando el recorrido erróneo lleve más de la mitad
 * del camino», aunque no llegue a topar con pared (cap. 4, «Laberintos», Registro).
 */
export function pasaDeLaMitad(recorrido: number, camino: number): boolean {
  return recorrido > camino / 2
}
