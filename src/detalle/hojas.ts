import type { IdSubprueba } from '../contenido/tipos'
import {
  REFRANES,
  TIPOS_DE_CATEGORIA,
  type BloqueDePuntos,
  type ClaseDeError,
  type ClaseDeVerbo,
  type Criterio,
  type DiscosDeHanoi,
  type Figura,
  type FormaStroop,
  type Letra,
  type Serie,
} from '../motor'
import type { Ensayos } from './ensayos'

export const CLASES_DE_ERROR = [
  'error',
  'perseveracion',
  'diferida',
  'mantenimiento',
] as const satisfies readonly ClaseDeError[]

export const CLASES_DE_VERBO = [
  'acierto',
  'perseveración',
  'intrusión',
  'sin regla',
] as const satisfies readonly ClaseDeVerbo[]

/** «Los que me gustan»: no describe a los animales, así que no es de ningún tipo. */
export const TIPOS_ANOTABLES = [...TIPOS_DE_CATEGORIA, 'ninguno'] as const

/** Una casilla por clave. La que no está es la que sigue sin anotar. */
type Casillas<K extends string | number, T> = { readonly [C in K]?: T }

/** Si una tarea se cortó por tiempo, qué se hace con ella: el manual no lo indica. */
export type Corte = 'por-decidir' | 'logrado' | 'sin-dato' | null

export interface FilaDeLaberintoAnotada {
  readonly toca: number
  readonly atraviesa: number
  readonly sinSalida: number
  readonly segundos: number | null
  readonly suspendido: boolean
}

export interface TareaDeHanoiAnotada {
  readonly movimientos: number
  readonly tipo1: number
  readonly tipo2: number
  readonly corte: Corte
  readonly tiempo: number | null
}

export interface GrupoAnotado {
  readonly criterio: string
  readonly animales: readonly string[]
  /** No cuentan: no corresponden a la categoría o no están en la lámina. */
  readonly tachados: readonly string[]
  readonly tipo: (typeof TIPOS_ANOTABLES)[number] | null
  /** Lugar del grupo con el que se junta. */
  readonly repite: number | null
}

export interface LineaAnotada {
  readonly palabra: string
  readonly clase: ClaseDeVerbo | null
}

interface HojaDeSerieAnotada<S extends Serie> {
  /** Lo que dijo, casilla por casilla. `null`: quedó un hueco. */
  readonly anotadas: Casillas<S, readonly (number | null)[]>
  readonly tiempos: Casillas<S, number>
}

interface HojaDeStroopAnotada {
  /** Por el número de cada palabra, desde 0. Sin marca, la dijo bien. */
  readonly marcas: Readonly<Record<number, 'error' | 'omitida'>>
  /** Cuántas palabras alcanzó a leer. `null`: todavía no se ha dicho. */
  readonly leidas: number | null
  readonly tiempo: number | null
}

type LetrasDeRefranes = readonly ('a' | 'b' | 'c' | null)[]

/** La hoja detallada de cada subprueba: solo lo que se registró, nunca lo que se calcula. */
export interface Hojas {
  readonly laberintos: { readonly filas: Casillas<1 | 2 | 3 | 4 | 5, FilaDeLaberintoAnotada> }
  readonly senalamiento: { readonly senaladas: readonly Figura[]; readonly tiempo: number | null }
  readonly ordenamiento: { readonly ensayos: Ensayos }
  readonly resta: HojaDeSerieAnotada<'resta40' | 'resta100'>
  readonly suma: HojaDeSerieAnotada<'suma'>
  readonly cartas: {
    /** Las letras marcadas en cada carta. */
    readonly anotadas: readonly (readonly Letra[])[]
    /** El criterio que sigue al completar las seis categorías: el manual no lo indica. */
    readonly trasLaSexta: Criterio | null
    /** La clase que eligió quien califica, por número de carta. */
    readonly clases: Readonly<Record<number, ClaseDeError>>
    readonly tiempo: number | null
  }
  readonly semanticas: { readonly grupos: readonly GrupoAnotado[] }
  readonly 'stroop-a': HojaDeStroopAnotada
  readonly fluidez: { readonly lineas: readonly LineaAnotada[] }
  readonly juego: {
    readonly casillas: readonly {
      readonly bloque: BloqueDePuntos
      /** `null`: el que toca en la secuencia. Si no, corregido a mano. */
      readonly castigo: boolean | null
    }[]
    /** Lo que dice la carta 18 del bloque 4: es dudosa en los datos. */
    readonly ultimaDelCuatro: 0 | 8
    readonly respuestas: readonly string[]
  }
  readonly refranes: {
    readonly elegidas: LetrasDeRefranes
    /** La que dijo primero, si cambió: se tacha y se deja legible. */
    readonly tachadas: LetrasDeRefranes
    readonly corte: Corte
    readonly tiempo: number | null
  }
  readonly hanoi: { readonly tareas: Casillas<DiscosDeHanoi, TareaDeHanoiAnotada> }
  readonly metamemoria: {
    readonly predicciones: Readonly<Record<string, number>>
    readonly ensayos: Ensayos
  }
  readonly visoespacial: { readonly ensayos: Ensayos<Figura> }
  readonly 'stroop-b': HojaDeStroopAnotada
}

/** Las hojas de una evaluación. La que falta es que esa subprueba se registró en modo rápido. */
export type Detalle = { readonly [K in IdSubprueba]?: Hojas[K] }

export const LABERINTO_EN_BLANCO: FilaDeLaberintoAnotada = {
  toca: 0,
  atraviesa: 0,
  sinSalida: 0,
  segundos: null,
  suspendido: false,
}

export const TORRE_EN_BLANCO: TareaDeHanoiAnotada = {
  movimientos: 0,
  tipo1: 0,
  tipo2: 0,
  corte: null,
  tiempo: null,
}

const STROOP_EN_BLANCO = { marcas: {}, leidas: null, tiempo: null }

export const HOJAS_EN_BLANCO: Hojas = {
  laberintos: { filas: {} },
  senalamiento: { senaladas: [], tiempo: null },
  ordenamiento: { ensayos: {} },
  resta: { anotadas: {}, tiempos: {} },
  suma: { anotadas: {}, tiempos: {} },
  cartas: { anotadas: [], trasLaSexta: null, clases: {}, tiempo: null },
  semanticas: { grupos: [] },
  'stroop-a': STROOP_EN_BLANCO,
  fluidez: { lineas: [] },
  juego: { casillas: [], ultimaDelCuatro: 0, respuestas: [] },
  refranes: {
    elegidas: REFRANES.map(() => null),
    tachadas: REFRANES.map(() => null),
    corte: null,
    tiempo: null,
  },
  hanoi: { tareas: {} },
  metamemoria: { predicciones: {}, ensayos: {} },
  visoespacial: { ensayos: {} },
  'stroop-b': STROOP_EN_BLANCO,
}

export const HOJAS_DE_STROOP: Record<FormaStroop, 'stroop-a' | 'stroop-b'> = {
  A: 'stroop-a',
  B: 'stroop-b',
}
