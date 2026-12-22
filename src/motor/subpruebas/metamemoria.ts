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
