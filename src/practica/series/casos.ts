import { calificarSerie, SERIES, type Serie } from '../../motor'
import type { DatosDelCaso } from '../tipos'

/** Algo que se oye o se ve mientras la persona cuenta, con su segundo desde «Comience». */
export type Suceso =
  /** `antes`: el número que dijo primero y corrigió. */
  | { tipo: 'respuesta'; segundo: number; numero: number; antes: number | null }
  /** El 40, el 100 o el uno, dichos antes de empezar la cuenta. */
  | { tipo: 'partida'; segundo: number; numero: number }
  /** El último número otra vez, para no perderse. */
  | { tipo: 'repite'; segundo: number; numero: number }
  | { tipo: 'dedos' | 'pregunta'; segundo: number }

export interface TareaDeSerie {
  serie: Serie
  sucesos: readonly Suceso[]
  /** Se cumplen los cinco minutos y sigue contando. */
  suspendida: boolean
}

export interface CasoDeSerie extends DatosDelCaso {
  tareas: readonly TareaDeSerie[]
}

/** Cinco minutos, con cualquier edad (cap. 4, «Resta consecutiva» y «Suma consecutiva»). */
export const LIMITE_DE_SERIE = 300

function leerSuceso(texto: string): Suceso {
  const [cuando, que = ''] = texto.split(' ')
  const segundo = Number(cuando)
  if (que === 'dedos' || que === 'pregunta') return { tipo: que, segundo }
  if (que.startsWith('(')) return { tipo: 'partida', segundo, numero: Number(que.slice(1, -1)) }
  if (que.startsWith('=')) return { tipo: 'repite', segundo, numero: Number(que.slice(1)) }
  const [antes, despues] = que.split('>').map(Number)
  return despues === undefined
    ? { tipo: 'respuesta', segundo, numero: antes!, antes: null }
    : { tipo: 'respuesta', segundo, numero: despues, antes: antes! }
}

/**
 * «2 (100), 6 93, 11 90>86, 15 =86, 20 dedos»: a los 2 segundos dice «cien»; a los 6, 93; a los
 * 11 dice 90 y lo corrige a 86; a los 15 repite el 86; a los 20 usa los dedos.
 */
export function leerTarea(serie: Serie, texto: string, suspendida = false): TareaDeSerie {
  return { serie, sucesos: texto.split(', ').map(leerSuceso), suspendida }
}

export type Respuesta = Extract<Suceso, { tipo: 'respuesta' }>

export const respuestasDe = ({ sucesos }: TareaDeSerie): Respuesta[] =>
  sucesos.filter((uno): uno is Respuesta => uno.tipo === 'respuesta')

export const numerosDe = (tarea: TareaDeSerie): number[] =>
  respuestasDe(tarea).map(({ numero }) => numero)

export const calificarTarea = (tarea: TareaDeSerie) =>
  calificarSerie(tarea.serie, numerosDe(tarea))

/** Los segundos que se anotan: hasta la última respuesta, o el límite entero si se suspende. */
export const duracionDe = (tarea: TareaDeSerie): number =>
  tarea.suspendida ? LIMITE_DE_SERIE : respuestasDe(tarea).at(-1)!.segundo

/** Cómo se nombra cada tarea y qué se hace en ella. */
export const TAREAS: Record<Serie, { donde: string; en: string; cambia: string; consigna: string }> =
  {
    resta40: {
      donde: 'Tarea A',
      en: ' en A',
      cambia: 'baja 3',
      consigna: 'con el 40 y «de tres en tres»',
    },
    resta100: {
      donde: 'Tarea B',
      en: ' en B',
      cambia: 'baja 7',
      consigna: 'con el 100 y «de siete en siete»',
    },
    suma: { donde: 'Suma', en: '', cambia: 'sube 5', consigna: 'desde el uno y «de cinco en cinco»' },
  }

/** «52 − 7» */
export function escribirCuenta(serie: Serie, numero: number): string {
  const { paso } = SERIES[serie]
  return `${numero} ${paso < 0 ? '−' : '+'} ${Math.abs(paso)}`
}

type ReglaComun =
  | 'material'
  | 'consigna'
  | 'dedos'
  | 'registro'
  | 'inicio'
  | 'anterior'
  | 'tiempo'
  | 'limite'

/** La resta y la suma repiten sus reglas, cada una con su cita. */
export const reglaDe = (serie: Serie, regla: ReglaComun) =>
  `${serie === 'suma' ? 'suma' : 'resta'}.${regla}` as const
