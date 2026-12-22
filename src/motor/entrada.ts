import { VARIABLES, type Variable } from './variables'

/** El manual anota 999 cuando una tarea no se realiza (cap. 4, «Criterios de aplicación»). */
const CODIGO_NO_APLICADA = 999

/** Una clave ausente es una puntuación sin registrar; «no-aplicada» es una decisión. */
export type Natural = number | 'no-aplicada'
export type Naturales = Partial<Record<Variable, Natural>>

export type Lectura =
  | { tipo: 'vacia' }
  | { tipo: 'natural'; natural: Natural }
  | { tipo: 'error'; texto: string }

/** Interpreta lo que se escribe en una casilla. Los tiempos admiten segundos o mm:ss. */
export function leerNatural(variable: Variable, escrito: string): Lectura {
  const texto = escrito.trim().replace(/^[−–]/, '-')
  if (texto === '') return { tipo: 'vacia' }

  const reloj = /^(\d{1,3}):(\d{2})$/.exec(texto)
  if (reloj) {
    if (!VARIABLES[variable].esTiempo) {
      return { tipo: 'error', texto: 'Solo los tiempos se escriben como mm:ss' }
    }
    const segundos = Number(reloj[2])
    if (segundos > 59) return { tipo: 'error', texto: 'Los segundos van de 00 a 59' }
    return { tipo: 'natural', natural: Number(reloj[1]) * 60 + segundos }
  }

  if (!/^-?\d+([.,]\d+)?$/.test(texto)) {
    return {
      tipo: 'error',
      texto: VARIABLES[variable].esTiempo ? 'Escribe segundos o mm:ss' : 'Escribe un número',
    }
  }
  const valor = Number(texto.replace(',', '.'))
  return { tipo: 'natural', natural: valor === CODIGO_NO_APLICADA ? 'no-aplicada' : valor }
}

/** El 999 nunca se califica como número, aunque llegue sin pasar por `leerNatural`. */
export function sinCodigo999(natural: Natural): Natural {
  return natural === CODIGO_NO_APLICADA ? 'no-aplicada' : natural
}
