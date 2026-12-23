/** Resta consecutiva (subprueba 4) y suma consecutiva (subprueba 5). */
export const SERIES = {
  resta40: { inicio: 40, paso: -3, maximo: 13 },
  resta100: { inicio: 100, paso: -7, maximo: 14 },
  suma: { inicio: 1, paso: 5, maximo: 20 },
} as const

export type Serie = keyof typeof SERIES

/** Las respuestas correctas, tal como vienen impresas en el protocolo. */
export function serieImpresa(serie: Serie): number[] {
  const { inicio, paso, maximo } = SERIES[serie]
  return Array.from({ length: maximo }, (_, i) => inicio + paso * (i + 1))
}

export interface RespuestaDeSerie {
  dicha: number
  /** Lo que tocaba decir a partir de la respuesta anterior. */
  esperada: number
  esAcierto: boolean
}

export interface CalificacionSerie {
  respuestas: RespuestaDeSerie[]
  aciertos: number
  errores: number
}

/**
 * Cada respuesta se compara con la anterior dada, no con la serie ideal (cap. 4, «Resta
 * consecutiva»): quien se equivoca una vez y sigue restando bien solo comete un error.
 */
export function calificarSerie(serie: Serie, dichas: readonly number[]): CalificacionSerie {
  const { inicio, paso } = SERIES[serie]
  // Si la persona empieza por el número de partida, no se registra.
  const contadas = dichas[0] === inicio ? dichas.slice(1) : dichas
  const respuestas = contadas.map((dicha, i) => {
    const esperada = (contadas[i - 1] ?? inicio) + paso
    return { dicha, esperada, esAcierto: dicha === esperada }
  })
  const aciertos = respuestas.filter(({ esAcierto }) => esAcierto).length
  return { respuestas, aciertos, errores: respuestas.length - aciertos }
}
