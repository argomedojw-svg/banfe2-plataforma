import type { IdSubprueba } from '../contenido/tipos'
import type { Natural, Naturales, Variable } from '../motor'
import { calcular, type Calculada } from './calcular'
import { HOJAS_EN_BLANCO, type Detalle, type Hojas } from './hojas'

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

function poner(naturales: Naturales, variable: Variable, natural: Natural | undefined): Naturales {
  const { [variable]: _, ...resto } = naturales
  return natural === undefined ? resto : { ...resto, [variable]: natural }
}

/**
 * Anota en una hoja y vuelve a calcular las puntuaciones que salen de ella. Las escritas a mano no
 * se tocan, y tampoco las que ya estaban antes de empezar la hoja: las escribió alguien.
 */
export function anotarHoja<K extends IdSubprueba>(
  registro: Registro,
  id: K,
  hoja: Hojas[K],
): Registro {
  const suyas = variablesDe(id)
  // Deshacer lo único que había anotado es no tener hoja.
  if (JSON.stringify(hoja) === JSON.stringify(HOJAS_EN_BLANCO[id])) return quitarHoja(registro, id)
  const corregidas = registro.detalle[id]
    ? registro.corregidas
    : [...registro.corregidas, ...suyas.filter((variable) => variable in registro.naturales)]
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

/** Escribe puntuaciones a mano. `null` la deja en blanco. Si hay hoja, queda constancia. */
export function escribirNaturales(
  registro: Registro,
  cambios: Partial<Record<Variable, Natural | null>>,
): Registro {
  let { naturales, corregidas } = registro
  for (const [variable, natural] of Object.entries(cambios) as [Variable, Natural | null][]) {
    naturales = poner(naturales, variable, natural ?? undefined)
    const calculada = segunLaHoja(registro, variable)
    corregidas = corregidas.filter((una) => una !== variable)
    // Escribir lo mismo que da la hoja no es corregirla.
    if (calculada && valorDe(calculada) !== (natural ?? undefined)) {
      corregidas = [...corregidas, variable]
    }
  }
  return { ...registro, naturales, corregidas }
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
