import crudos from '../datos/banfe2_datos.json'
import type { Codigo, Columna, DatosBanfe, GrupoNormativo, IdGrupo, Rango } from './tipos'
import type { Seccion, Variable } from './variables'

/** Lo impreso, sin corregir. Las correcciones viven aparte, en `erratas.ts`. */
export const DATOS = crudos as unknown as DatosBanfe

export const NOMBRE_COLUMNA: Record<Columna, string> = {
  OM: 'Orbitomedial',
  PFA: 'Prefrontal anterior',
  DL: 'Dorsolateral',
  TOTAL: 'Total de la batería',
}

export const NOMBRE_SECCION: Record<Seccion, string> = {
  OM: 'Orbitomedial',
  PFA: 'Prefrontal anterior',
  MT: 'Memoria de trabajo',
  FE: 'Funciones ejecutivas',
}

/**
 * El manual repite el título A-9 en tres tablas y B-10 en otras tres, una por grupo de
 * edad: el nombre de la tabla va siempre acompañado del grupo.
 */
const TABLAS: Record<IdGrupo, { A: string; B: string }> = {
  '6-7': { A: 'A-1', B: 'B-1' },
  '8-9': { A: 'A-2', B: 'B-2' },
  '10-11': { A: 'A-3', B: 'B-3' },
  '12-13': { A: 'A-4', B: 'B-4' },
  '14-15': { A: 'A-5', B: 'B-5' },
  '16-30_esc4-9': { A: 'A-6', B: 'B-6' },
  '16-30_esc10-24': { A: 'A-7', B: 'B-8' },
  '31-55_esc4-9': { A: 'A-8', B: 'B-9' },
  '31-55_esc10-24': { A: 'A-9', B: 'B-10' },
  '56-65_esc10-24': { A: 'A-9', B: 'B-10' },
  '66-80_esc10-24': { A: 'A-9', B: 'B-10' },
}

export function tablaA(grupo: IdGrupo): string {
  return TABLAS[grupo].A
}

export function tablaB(grupo: IdGrupo, columna: Columna): string {
  // La tabla de este grupo no cabía en una página: el total está en la B-7.
  if (grupo === '16-30_esc4-9' && columna === 'TOTAL') return 'B-7'
  return TABLAS[grupo].B
}

export function describirGrupo({ edad, escolaridad }: GrupoNormativo): string {
  const anios = `${edad[0]} a ${edad[1]} años`
  return escolaridad ? `${anios}, escolaridad ${escolaridad[0]} a ${escolaridad[1]}` : anios
}

/** «Tabla A-9 (31 a 55 años, escolaridad 10 a 24)»: el nombre solo no la distingue. */
export function citarTabla(tabla: string, grupo: GrupoNormativo): string {
  return `Tabla ${tabla} (${describirGrupo(grupo)})`
}

export function enRango(valor: number, rango: Rango): boolean {
  return valor >= rango.min && (rango.max === null || valor <= rango.max)
}

export function escribirRango({ min, max }: Rango): string {
  if (max === null) return `${min} o más`
  return min === max ? `${min}` : `${min} a ${max}`
}

export interface CeldaDeCodigo {
  codigo: Codigo
  /** `null`: la celda está en blanco en el manual. */
  rango: Rango | null
}

/** Las cinco celdas impresas de una fila de la tabla A. `null` si se suma sin codificar. */
export function filaDeTablaA(grupo: GrupoNormativo, variable: Variable): CeldaDeCodigo[] | null {
  const fila = grupo.tablaA[variable]
  if (!fila) return null
  return ([1, 2, 3, 4, 5] as const).map((codigo) => ({ codigo, rango: fila[codigo - 1] ?? null }))
}

export interface FilaCercana {
  natural: number
  normalizada: number | null
  esLaBuscada: boolean
}

/**
 * Las filas impresas de la tabla B alrededor de un natural: enseñan cuánto mueve el
 * resultado un solo punto. Lo impreso va tal cual, también si tiene una errata.
 */
export function filasCercanas(
  grupo: GrupoNormativo,
  columna: Columna,
  natural: number,
  margen = 2,
): FilaCercana[] {
  const filas = grupo.tablaB[columna]
  const siguiente = filas.findIndex(([valor]) => valor > natural)
  const fin = siguiente < 0 ? filas.length : siguiente
  // Puede no haber ninguna, si el natural no está impreso, o haber dos con el mismo.
  const iguales = filas.filter(([valor]) => valor === natural).length
  return filas
    .slice(Math.max(0, fin - iguales - margen), fin + margen)
    .map(([valor, normalizada]) => ({ natural: valor, normalizada, esLaBuscada: valor === natural }))
}
