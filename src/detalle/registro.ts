import type { IdSubprueba } from '../contenido/tipos'
import type { DiscosDeHanoi, Natural, Naturales, Variable } from '../motor'
import { calcular, type Calculada } from './calcular'
import { conCasilla } from './formas'
import { HOJAS_EN_BLANCO, TORRE_EN_BLANCO, type Detalle, type Hojas } from './hojas'

/** Lo que cambia al registrar. `naturales` es lo único que entra en el cálculo del resultado. */
export interface Registro {
  naturales: Naturales
  /** Las hojas detalladas, por subprueba. */
  detalle: Detalle
  /** Las puntuaciones escritas a mano en una subprueba que tiene hoja: la hoja ya no las cambia. */
  corregidas: readonly Variable[]
}

export const SIN_DETALLE = { detalle: {}, corregidas: [] } satisfies Partial<Registro>

const SUBPRUEBAS = Object.keys(HOJAS_EN_BLANCO) as IdSubprueba[]

const variablesDe = (id: IdSubprueba) =>
  Object.keys(calcular(id, HOJAS_EN_BLANCO[id])) as Variable[]

const HOJA_DE = new Map(SUBPRUEBAS.flatMap((id) => variablesDe(id).map((una) => [una, id] as const)))

/** Lo que da la hoja para una puntuación. `null` si su subprueba no tiene hoja. */
export function segunLaHoja({ detalle }: Pick<Registro, 'detalle'>, variable: Variable) {
  const id = HOJA_DE.get(variable)!
  const hoja = detalle[id]
  return hoja ? calcular<IdSubprueba>(id, hoja)[variable]! : null
}

const valorDe = (calculada: Calculada): Natural | undefined =>
  'natural' in calculada ? calculada.natural : undefined

const poner = (naturales: Naturales, variable: Variable, natural: Natural | undefined) =>
  conCasilla(naturales, variable, natural ?? null)

type EscribirTiempo<H> = (hoja: H, segundos: number | null) => H

const suTiempo = <H extends { tiempo: number | null }>(hoja: H, tiempo: number | null): H => ({
  ...hoja,
  tiempo,
})

const tiempoDeTorre =
  (discos: DiscosDeHanoi): EscribirTiempo<Hojas['hanoi']> =>
  ({ tareas }, tiempo) => {
    const tarea = { ...TORRE_EN_BLANCO, ...tareas[discos], tiempo }
    const enBlanco = JSON.stringify(tarea) === JSON.stringify(TORRE_EN_BLANCO)
    return { tareas: conCasilla(tareas, discos, enBlanco ? null : tarea) }
  }

/**
 * Los tiempos que la hoja solo copia. Se escriben en su casilla de siempre y pasan a la hoja: así
 * hay un solo lugar para cada uno, y escribirlo no es corregir nada.
 */
const TIEMPOS: {
  readonly [K in IdSubprueba]?: Partial<Record<Variable, EscribirTiempo<Hojas[K]>>>
} = {
  senalamiento: { senalamiento_tiempo: suTiempo },
  resta: {
    resta40_tiempo: (hoja, s) => ({ ...hoja, tiempos: conCasilla(hoja.tiempos, 'resta40', s) }),
    resta100_tiempo: (hoja, s) => ({ ...hoja, tiempos: conCasilla(hoja.tiempos, 'resta100', s) }),
  },
  suma: { suma_tiempo: (hoja, s) => ({ ...hoja, tiempos: conCasilla(hoja.tiempos, 'suma', s) }) },
  cartas: { cartas_tiempo: suTiempo },
  'stroop-a': { stroopA_tiempo: suTiempo },
  refranes: { refranes_tiempo: suTiempo },
  hanoi: { hanoi3_tiempo: tiempoDeTorre(3), hanoi4_tiempo: tiempoDeTorre(4) },
  'stroop-b': { stroopB_tiempo: suTiempo },
}

const enSuHoja = (id: IdSubprueba, variable: Variable) =>
  TIEMPOS[id]?.[variable] as EscribirTiempo<Hojas[IdSubprueba]> | undefined

/** Si sale de una cuenta con lo registrado en su hoja: ni escrita a mano ni un tiempo copiado. */
export const saleDeLaHoja = (registro: Registro, variable: Variable): boolean =>
  registro.detalle[HOJA_DE.get(variable)!] !== undefined &&
  !registro.corregidas.includes(variable) &&
  !enSuHoja(HOJA_DE.get(variable)!, variable)

/** Lo que falta en una hoja para que dé estas puntuaciones, dicho una sola vez. */
export function faltasDe(registro: Registro, variables: readonly Variable[]): string[] {
  const faltas = variables
    .filter((variable) => !registro.corregidas.includes(variable))
    .flatMap((variable) => {
      const calculada = segunLaHoja(registro, variable)
      return calculada && 'falta' in calculada ? [calculada.falta] : []
    })
  return [...new Set(faltas)]
}

/** Un tiempo de cero o «no aplicada» no cabe en la hoja: se queda como corrección a mano. */
const esDuracion = (natural: Natural | null | undefined): natural is number =>
  typeof natural === 'number' && natural > 0

/** Al empezar una hoja, los tiempos que ya estaban escritos pasan a ella. */
function recogerTiempos<K extends IdSubprueba>(
  { naturales }: Registro,
  id: K,
  hoja: Hojas[K],
): Hojas[K] {
  return variablesDe(id).reduce((una, variable) => {
    const escrito = naturales[variable]
    const anotar = enSuHoja(id, variable)
    return anotar && esDuracion(escrito) ? (anotar(una, escrito) as Hojas[K]) : una
  }, hoja)
}

/**
 * Anota en una hoja y vuelve a calcular las puntuaciones que salen de ella. Las escritas a mano no
 * se tocan, y tampoco las que ya estaban antes de empezar la hoja: las escribió alguien.
 */
export function anotarHoja<K extends IdSubprueba>(
  registro: Registro,
  id: K,
  nueva: Hojas[K],
): Registro {
  const suyas = variablesDe(id)
  // Deshacer lo único que había anotado es no tener hoja.
  if (JSON.stringify(nueva) === JSON.stringify(HOJAS_EN_BLANCO[id])) return quitarHoja(registro, id)
  const empieza = registro.detalle[id] === undefined
  const hoja = empieza ? recogerTiempos(registro, id, nueva) : nueva
  const yaEscrita = (variable: Variable) =>
    variable in registro.naturales &&
    !(enSuHoja(id, variable) && esDuracion(registro.naturales[variable]))
  const corregidas = empieza
    ? [...registro.corregidas, ...suyas.filter(yaEscrita)]
    : registro.corregidas
  const cuenta = calcular(id, hoja)
  return {
    naturales: suyas
      .filter((variable) => !corregidas.includes(variable))
      .reduce((todas, una) => poner(todas, una, valorDe(cuenta[una]!)), registro.naturales),
    detalle: { ...registro.detalle, [id]: hoja },
    corregidas,
  }
}

/** Borra una hoja con las puntuaciones que salían de ella. Lo escrito a mano se queda. */
export function quitarHoja(registro: Registro, id: IdSubprueba): Registro {
  const { [id]: hoja, ...detalle } = registro.detalle
  if (!hoja) return registro
  const suyas = variablesDe(id)
  return {
    naturales: suyas
      .filter((variable) => !registro.corregidas.includes(variable))
      .reduce((todas, una) => poner(todas, una, undefined), registro.naturales),
    detalle,
    corregidas: registro.corregidas.filter((variable) => !suyas.includes(variable)),
  }
}

/** Escribe una puntuación a mano. Si es un tiempo que la hoja solo copia, lo escribe en la hoja. */
function escribirUna(registro: Registro, variable: Variable, natural: Natural | null): Registro {
  const id = HOJA_DE.get(variable)!
  const { detalle, naturales } = registro
  const hoja = detalle[id]
  const corregidas = registro.corregidas.filter((una) => una !== variable)
  const escrita = natural ?? undefined

  const anotar = hoja && enSuHoja(id, variable)
  if (anotar && (natural === null || esDuracion(natural))) {
    const nueva = anotar(hoja, natural)
    // Salvo que la hoja diga otra cosa: si la tarea quedó sin dato, su tiempo no cuenta.
    if (valorDe(calcular<IdSubprueba>(id, nueva)[variable]!) === escrita) {
      return anotarHoja({ naturales, detalle, corregidas }, id, nueva)
    }
  }

  const calculada = segunLaHoja(registro, variable)
  return {
    naturales: poner(naturales, variable, escrita),
    detalle,
    // Escribir lo mismo que da la hoja no es corregirla.
    corregidas:
      calculada && valorDe(calculada) !== escrita ? [...corregidas, variable] : corregidas,
  }
}

/** Escribe puntuaciones a mano. `null` la deja en blanco. Si hay hoja, queda constancia. */
export function escribirNaturales(
  registro: Registro,
  cambios: Partial<Record<Variable, Natural | null>>,
): Registro {
  return (Object.entries(cambios) as [Variable, Natural | null][]).reduce(
    (actual, [variable, natural]) => escribirUna(actual, variable, natural),
    registro,
  )
}

/** Una puntuación que no es la que da su hoja. */
export interface Correccion {
  variable: Variable
  /** `null`: quedó en blanco. */
  escrita: Natural | null
  hoja: Calculada
}

/** Las diferencias entre lo que dan las hojas y lo que cuenta para el resultado. */
export function correccionesDe(registro: Pick<Registro, 'naturales' | 'detalle'>): Correccion[] {
  return SUBPRUEBAS.flatMap((id) => {
    const hoja = registro.detalle[id]
    if (!hoja) return []
    const cuenta = calcular<IdSubprueba>(id, hoja)
    return variablesDe(id).flatMap((variable) => {
      const calculada = cuenta[variable]!
      const escrita = registro.naturales[variable]
      return escrita === valorDe(calculada) ? [] : [{ variable, escrita: escrita ?? null, hoja: calculada }]
    })
  })
}

/** Comprueba la lista de correcciones que viene de un archivo. */
export function leerCorregidas(dato: unknown): readonly Variable[] {
  if (dato === undefined) return []
  if (!Array.isArray(dato) || !dato.every((una) => HOJA_DE.has(una as Variable))) {
    throw new TypeError('las correcciones a mano no se entienden')
  }
  return dato as Variable[]
}
