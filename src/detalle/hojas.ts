import type { IdSubprueba } from '../contenido/tipos'
import {
  BLOQUES,
  CARTAS_POR_BLOQUE,
  CASILLAS_DEL_JUEGO,
  LAMINA_1,
  LETRAS,
  MAXIMO_STROOP,
  REFRANES,
  SERIES,
  TARJETAS,
  TIPOS_DE_CATEGORIA,
  type ClaseDeError,
  type ClaseDeVerbo,
  type FormaStroop,
} from '../motor'
import { claveDe } from './ensayos'
import {
  casillas,
  entero,
  esObjeto,
  exigir,
  ficha,
  lista,
  oNada,
  segundos,
  siONo,
  texto,
  unoDe,
  type DeForma,
  type Forma,
} from './formas'

/** Un conteo cualquiera: errores, movimientos, predicciones. */
const conteo = entero(999)
const tiempo = oNada(segundos)
const figura = unoDe(LAMINA_1.flat())

/** Si una tarea se cortó por tiempo, qué se hace con ella: el manual no lo indica. */
const corte = oNada(unoDe(['por-decidir', 'logrado', 'sin-dato']))

const hasta = (cuantos: number) => Array.from({ length: cuantos }, (_, i) => i + 1)

/** Las claves de los ensayos: «1-1», «1-2»… Con claves libres se colaría cualquier cosa. */
const ensayos = <T extends string>(grupos: number, porGrupo: number, dicho: Forma<T>) =>
  casillas(
    hasta(grupos).flatMap((grupo) => hasta(porGrupo).map((ensayo) => claveDe(grupo, ensayo))),
    lista(dicho, 60),
  )

const palabra = texto(40)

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

const serie = <const S extends 'resta40' | 'resta100' | 'suma'>(series: readonly S[]) => {
  const maximo = Math.max(...series.map((una) => SERIES[una].maximo))
  return ficha({
    /** Lo que dijo, casilla por casilla. `null`: quedó un hueco. */
    anotadas: casillas(series, lista(oNada(conteo), maximo)),
    tiempos: casillas(series, segundos),
  })
}

const stroop = ficha({
  /** Por el número de cada palabra, desde 0. Sin marca, la dijo bien. */
  marcas: casillas(
    hasta(MAXIMO_STROOP).map((numero) => numero - 1),
    unoDe(['error', 'omitida']),
  ),
  /** Cuántas palabras alcanzó a leer. `null`: todavía no se ha dicho. */
  leidas: oNada(entero(MAXIMO_STROOP)),
  tiempo,
})

const juego = ficha({
  casillas: lista(
    ficha({
      bloque: unoDe(BLOQUES),
      /** `null`: el que toca en la secuencia. Si no, corregido a mano. */
      castigo: oNada(siONo),
    }),
    CASILLAS_DEL_JUEGO,
  ),
  /** Lo que dice la carta 18 del bloque 4: es dudosa en los datos. */
  ultimaDelCuatro: unoDe([0, 8]),
  respuestas: lista(texto(300), 4),
})

/** Una letra por refrán. */
const letrasDeRefranes = lista(
  oNada(unoDe(['a', 'b', 'c'])),
  REFRANES.length,
  REFRANES.length,
)

const FORMAS = {
  laberintos: ficha({
    filas: casillas(
      [1, 2, 3, 4, 5],
      ficha({ toca: conteo, atraviesa: conteo, sinSalida: conteo, segundos: tiempo, suspendido: siONo }),
    ),
  }),
  senalamiento: ficha({ senaladas: lista(figura, 200), tiempo }),
  ordenamiento: ficha({ ensayos: ensayos(3, 5, palabra) }),
  resta: serie(['resta40', 'resta100']),
  suma: serie(['suma']),
  cartas: ficha({
    /** Las letras marcadas en cada carta. */
    anotadas: lista(lista(unoDe(LETRAS), 3), TARJETAS.length),
    /** El criterio que sigue al completar las seis categorías: el manual no lo indica. */
    trasLaSexta: oNada(unoDe(['C', 'F', 'N'])),
    /** La clase que eligió quien califica, por número de carta. */
    clases: casillas(hasta(TARJETAS.length), unoDe(CLASES_DE_ERROR)),
    tiempo,
  }),
  semanticas: ficha({
    grupos: lista(
      ficha({
        criterio: texto(120),
        animales: lista(palabra, 40),
        /** No cuentan: no corresponden a la categoría o no están en la lámina. */
        tachados: lista(palabra, 40),
        tipo: oNada(unoDe(TIPOS_ANOTABLES)),
        /** Lugar del grupo con el que se junta. */
        repite: oNada(entero(29)),
      }),
      30,
    ),
  }),
  'stroop-a': stroop,
  fluidez: ficha({
    lineas: lista(ficha({ palabra: texto(80), clase: oNada(unoDe(CLASES_DE_VERBO)) }), 120),
  }),
  juego: ((dato) => {
    const hoja = juego(dato)
    exigir(
      BLOQUES.every(
        (bloque) => hoja.casillas.filter((una) => una.bloque === bloque).length <= CARTAS_POR_BLOQUE,
      ),
    )
    return hoja
  }) satisfies typeof juego,
  refranes: ficha({
    elegidas: letrasDeRefranes,
    /** La que dijo primero, si cambió: se tacha y se deja legible. */
    tachadas: letrasDeRefranes,
    corte,
    tiempo,
  }),
  hanoi: ficha({
    tareas: casillas([3, 4], ficha({ movimientos: conteo, tipo1: conteo, tipo2: conteo, corte, tiempo })),
  }),
  metamemoria: ficha({
    predicciones: casillas(
      hasta(5).map((ensayo) => claveDe(1, ensayo)),
      conteo,
    ),
    ensayos: ensayos(1, 5, palabra),
  }),
  visoespacial: ficha({ ensayos: ensayos(4, 2, figura) }),
  'stroop-b': stroop,
} satisfies Record<IdSubprueba, Forma<unknown>>

/** La hoja detallada de cada subprueba: solo lo que se registró, nunca lo que se calcula. */
export type Hojas = { readonly [K in IdSubprueba]: DeForma<(typeof FORMAS)[K]> }

/** Las hojas de una evaluación. La que falta es que esa subprueba se registró en modo rápido. */
export type Detalle = { readonly [K in IdSubprueba]?: Hojas[K] }

export type Corte = DeForma<typeof corte>
export type FilaDeLaberintoAnotada = NonNullable<Hojas['laberintos']['filas'][1]>
export type TareaDeHanoiAnotada = NonNullable<Hojas['hanoi']['tareas'][3]>
export type GrupoAnotado = Hojas['semanticas']['grupos'][number]
export type LineaAnotada = Hojas['fluidez']['lineas'][number]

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

const esHoja = (id: string): id is IdSubprueba => Object.hasOwn(FORMAS, id)

/** Comprueba las hojas que vienen de un archivo. Antes de la fase 6 las evaluaciones no traían. */
export function leerDetalle(dato: unknown): Detalle {
  if (dato === undefined) return {}
  if (!esObjeto(dato)) throw new TypeError('las hojas detalladas no se entienden')
  const leidas = Object.entries(dato).map(([id, hoja]) => {
    if (!esHoja(id)) throw new TypeError(`no existe la hoja «${id}»`)
    try {
      return [id, FORMAS[id](hoja)]
    } catch {
      throw new TypeError(`la hoja «${id}» no se entiende`)
    }
  })
  return Object.fromEntries(leidas) as Detalle
}
