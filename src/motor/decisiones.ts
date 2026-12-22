import type { Columna } from './tipos'
import type { Variable } from './variables'

/**
 * Lo que elige quien califica. `sin-valor` deja la puntuación en blanco a propósito;
 * `fuera-de-tabla` acepta que el total no está en la tabla B.
 */
export type Eleccion = number | 'fuera-de-tabla' | 'sin-valor' | 'sube' | 'baja'

/**
 * Elecciones guardadas con la evaluación. La clave incluye el valor que provocó la duda:
 * si la puntuación cambia, la elección anterior deja de aplicarse y se pregunta de nuevo.
 */
export type Elecciones = Readonly<Record<string, Eleccion>>

export interface Opcion {
  eleccion: Eleccion
  /** Es lo que trae la tabla impresa. */
  impresa: boolean
  /** Es la corrección propuesta en las erratas. */
  propuesta: boolean
}

export interface DecisionPendiente {
  id: string
  clase: 'codigo' | 'normalizada' | 'perfil' | 'redondeo'
  /** Puntuaciones que esperan esta decisión. */
  puntuaciones: (Variable | Columna)[]
  valor: number
  /** Tabla que falla, con su grupo. `null` si la duda no es de una tabla. */
  tabla: string | null
  impreso: string
  /** `null`: no hay base para proponer nada, y no se propone. */
  propuesto: string | null
  motivo: string
  opciones: Opcion[]
  /** Enteros que se aceptan además de las opciones. */
  admite: { min: number; max: number } | null
}

export type Origen = 'impreso' | 'propuesto' | 'impreso y propuesto' | 'propio' | 'sin valor'

export interface DecisionTomada extends DecisionPendiente {
  eleccion: Eleccion
  origen: Origen
}

export function estaTomada(
  decision: DecisionPendiente | DecisionTomada,
): decision is DecisionTomada {
  return 'eleccion' in decision
}

function buscarOrigen({ opciones, admite }: DecisionPendiente, eleccion: Eleccion): Origen | null {
  const opcion = opciones.find((candidata) => candidata.eleccion === eleccion)
  if (opcion?.impresa && opcion.propuesta) return 'impreso y propuesto'
  if (opcion?.impresa) return 'impreso'
  if (opcion?.propuesta) return 'propuesto'
  if (opcion) return 'propio'
  if (!admite) return null
  if (eleccion === 'sin-valor') return 'sin valor'
  const admitida =
    typeof eleccion === 'number' &&
    Number.isInteger(eleccion) &&
    eleccion >= admite.min &&
    eleccion <= admite.max
  return admitida ? 'propio' : null
}

/** Aplica la elección guardada. Sin elección válida, la decisión sigue pendiente. */
export function resolver(
  decision: DecisionPendiente,
  elecciones: Elecciones,
): DecisionPendiente | DecisionTomada {
  const eleccion = elecciones[decision.id]
  if (eleccion === undefined) return decision
  const origen = buscarOrigen(decision, eleccion)
  return origen ? { ...decision, eleccion, origen } : decision
}

/** Une las opciones impresas y las propuestas; una misma opción puede ser ambas cosas. */
export function reunirOpciones(
  impresas: readonly Eleccion[],
  propuestas: readonly Eleccion[],
): Opcion[] {
  return [...new Set([...impresas, ...propuestas])].map((eleccion) => ({
    eleccion,
    impresa: impresas.includes(eleccion),
    propuesta: propuestas.includes(eleccion),
  }))
}

export const ID_REDONDEO = 'redondeo:0.5'

/** Un solo criterio por evaluación: subir en una puntuación y bajar en otra la sesgaría. */
export function decisionDeRedondeo(puntuaciones: Variable[]): DecisionPendiente {
  return {
    id: ID_REDONDEO,
    clase: 'redondeo',
    puntuaciones,
    valor: 0.5,
    tabla: null,
    impreso: 'menor de 0.5 baja y mayor de 0.5 sube',
    propuesto: null,
    motivo: 'El manual no indica qué hacer con 0.5 exacto (cap. 4, «Cálculo de puntuaciones naturales»)',
    opciones: [
      { eleccion: 'baja', impresa: false, propuesta: false },
      { eleccion: 'sube', impresa: false, propuesta: false },
    ],
    admite: null,
  }
}
