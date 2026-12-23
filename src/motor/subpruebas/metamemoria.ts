import { clasificarPalabras, type TipoDePalabra } from './palabras'

/** En el orden en que se leen, siempre el mismo. */
export const PALABRAS_DE_METAMEMORIA = [
  'Pera',
  'Tubo',
  'Vaca',
  'Bote',
  'Goma',
  'Lija',
  'Mano',
  'Arco',
  'Carta',
] as const

/** Se hacen los cinco, aunque recuerde antes las nueve palabras. */
export const ENSAYOS_DE_METAMEMORIA = 5

export interface EnsayoDeMetamemoria {
  /** Cuántas palabras dijo que recordaría. */
  prediccion: number
  recordadas: number
}

export interface CalificacionMetamemoria {
  /** Predicción menos recordadas en cada ensayo, con su signo. */
  diferencias: number[]
  /** Predijo de más. */
  positivos: number
  /** Predijo de menos. Se suma sin el signo. */
  negativos: number
}

/** Suma por separado los errores de más y de menos (cap. 4, «Metamemoria»). */
export function calificarMetamemoria(
  ensayos: readonly EnsayoDeMetamemoria[],
): CalificacionMetamemoria {
  const diferencias = ensayos.map(({ prediccion, recordadas }) => prediccion - recordadas)
  const sumar = (signo: 1 | -1) =>
    diferencias.reduce((suma, diferencia) => suma + Math.max(0, signo * diferencia), 0)
  return { diferencias, positivos: sumar(1), negativos: sumar(-1) }
}

export interface RecuerdoCalificado {
  tipos: TipoDePalabra[]
  /** Solo las de la lista, una vez cada una: es el total que se le dice a la persona. */
  recordadas: number
}

/** Lo que recordó en cada ensayo (cap. 4, «Metamemoria», Calificación). */
export function calificarRecuerdo(
  ensayos: readonly (readonly string[])[],
): RecuerdoCalificado[] {
  return clasificarPalabras(PALABRAS_DE_METAMEMORIA, ensayos).map((tipos) => ({
    tipos,
    recordadas: tipos.filter((tipo) => tipo === 'de la lista').length,
  }))
}
