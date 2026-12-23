import { leerDetalle } from '../detalle/hojas'
import { leerCorregidas, SIN_DETALLE, type Registro } from '../detalle/registro'
import {
  escribirNormalizada,
  esVariable,
  type Columna,
  type Eleccion,
  type Elecciones,
  type Evaluacion,
  type Natural,
  type Naturales,
  type Resultado,
  type ResultadoDeColumna,
} from '../motor'

/** Lo que se leía en una columna al cerrar la evaluación. */
export interface TotalAlCerrar {
  natural: number | null
  normalizada: string | null
  nivel: string
}

export interface Cierre {
  fecha: string
  /** `null` si no había baremo. */
  totales: Record<Columna, TotalAlCerrar> | null
}

/**
 * Una evaluación tal como se guarda: las naturales, las hojas de las que salen y las decisiones.
 * El resultado se recalcula siempre, y al cerrarla se conserva una foto para notar si el cálculo
 * cambia.
 */
export interface EvaluacionGuardada extends Required<Evaluacion>, Registro {
  id: string
  /** Código de la persona, nunca su nombre. */
  persona: string
  /** Día de la evaluación, AAAA-MM-DD. */
  fecha: string
  nacimiento: string | null
  creada: string
  modificada: string
  /** Sube en cada guardado: así se nota si otra pestaña cambió la misma evaluación. */
  revision: number
  cierre: Cierre | null
}

export type DatosDePersona = Pick<
  EvaluacionGuardada,
  'persona' | 'fecha' | 'nacimiento' | 'edad' | 'escolaridad'
>

export function crearEvaluacion(datos: DatosDePersona): EvaluacionGuardada {
  const ahora = new Date().toISOString()
  return {
    ...datos,
    id: crypto.randomUUID(),
    naturales: {},
    ...SIN_DETALLE,
    elecciones: {},
    creada: ahora,
    modificada: ahora,
    revision: 0,
    cierre: null,
  }
}

const COLUMNAS = ['OM', 'PFA', 'DL', 'TOTAL'] as const satisfies readonly Columna[]

export function fotografiar(resultado: Resultado): Cierre['totales'] {
  if (resultado.tipo !== 'con-baremo') return null
  const foto = ({ natural, normalizada, niveles }: ResultadoDeColumna): TotalAlCerrar => ({
    natural,
    normalizada: normalizada && escribirNormalizada(normalizada),
    nivel: niveles.join(' o '),
  })
  const { areas, total } = resultado
  return { OM: foto(areas.OM), PFA: foto(areas.PFA), DL: foto(areas.DL), TOTAL: foto(total) }
}

/** Columnas que hoy se leen distinto de como quedaron al cerrar. */
export function cambiosDesdeElCierre({ totales }: Cierre, resultado: Resultado): Columna[] {
  const ahora = fotografiar(resultado)
  return COLUMNAS.filter((columna) =>
    (['natural', 'normalizada', 'nivel'] as const).some(
      (dato) => totales?.[columna][dato] !== ahora?.[columna][dato],
    ),
  )
}

/** Por qué no sirve un código. `null` si sirve. */
export function revisarCodigo(codigo: string): string | null {
  if (codigo === '') return 'Escribe un código, como P-001'
  if (!/^[\p{L}\d][\p{L}\d._-]*$/u.test(codigo)) {
    return 'Usa solo letras, números, guion, punto o guion bajo'
  }
  if (codigo.length > 20) return 'Usa 20 caracteres como máximo'
  if (!/\d/.test(codigo)) return 'Incluye al menos un número: sin él parece un nombre'
  if (/^\d{8}$/.test(codigo)) return 'Ocho cifras seguidas parecen un DNI: usa otro código'
  return null
}

/** «p-014» y «P-014» son la misma persona. */
export function normalizarCodigo(codigo: string): string {
  return codigo.trim().toLocaleUpperCase('es')
}

function exigir(condicion: unknown, texto: string): asserts condicion {
  if (!condicion) throw new TypeError(texto)
}

function esObjeto(dato: unknown): dato is Record<string, unknown> {
  return typeof dato === 'object' && dato !== null && !Array.isArray(dato)
}

const esDia = (dato: unknown): dato is string =>
  typeof dato === 'string' &&
  /^\d{4}-\d{2}-\d{2}$/.test(dato) &&
  new Date(`${dato}T00:00:00Z`).toJSON()?.startsWith(dato) === true

const esMomento = (dato: unknown): dato is string =>
  typeof dato === 'string' && !Number.isNaN(Date.parse(dato))

const esEntero = (dato: unknown, maximo: number): dato is number =>
  Number.isInteger(dato) && (dato as number) >= 0 && (dato as number) <= maximo

const esNatural = (dato: unknown): dato is Natural =>
  dato === 'no-aplicada' || (typeof dato === 'number' && Number.isFinite(dato))

const esEleccion = (dato: unknown): dato is Eleccion =>
  ['fuera-de-tabla', 'sin-valor', 'sube', 'baja'].includes(dato as string) ||
  (typeof dato === 'number' && Number.isFinite(dato))

const esTotal = (dato: unknown): dato is TotalAlCerrar =>
  esObjeto(dato) &&
  (dato.natural === null || typeof dato.natural === 'number') &&
  (dato.normalizada === null || typeof dato.normalizada === 'string') &&
  typeof dato.nivel === 'string'

function leerCierre(dato: unknown): Cierre | null {
  if (dato === null) return null
  exigir(esObjeto(dato) && esMomento(dato.fecha), 'el cierre no se entiende')
  if (dato.totales === null) return { fecha: dato.fecha, totales: null }
  const { totales } = dato
  exigir(
    esObjeto(totales) && COLUMNAS.every((columna) => esTotal(totales[columna])),
    'los totales del cierre no se entienden',
  )
  return { fecha: dato.fecha, totales: totales as Record<Columna, TotalAlCerrar> }
}

/**
 * Comprueba una evaluación que viene de un archivo y se queda solo con lo conocido. Lanza
 * un `TypeError` que dice qué falla.
 */
export function leerEvaluacion(dato: unknown): EvaluacionGuardada {
  exigir(esObjeto(dato), 'no es una evaluación')
  const { id, persona, fecha, nacimiento, edad, escolaridad, creada, modificada, revision } = dato
  exigir(typeof id === 'string' && id !== '', 'falta el identificador')
  exigir(typeof persona === 'string' && revisarCodigo(persona) === null, 'el código no es válido')
  exigir(esDia(fecha), 'la fecha de evaluación no es válida')
  exigir(nacimiento === null || esDia(nacimiento), 'la fecha de nacimiento no es válida')
  exigir(esEntero(edad, 130), 'la edad no es válida')
  exigir(escolaridad === null || esEntero(escolaridad, 60), 'la escolaridad no es válida')
  exigir(esMomento(creada) && esMomento(modificada), 'faltan las fechas de guardado')
  exigir(esEntero(revision, Number.MAX_SAFE_INTEGER), 'falta la revisión')

  exigir(esObjeto(dato.naturales), 'faltan las puntuaciones')
  for (const [variable, natural] of Object.entries(dato.naturales)) {
    exigir(esVariable(variable), `no existe la puntuación «${variable}»`)
    exigir(esNatural(natural), `la puntuación «${variable}» no se entiende`)
  }
  exigir(
    esObjeto(dato.elecciones) && Object.values(dato.elecciones).every(esEleccion),
    'las decisiones no se entienden',
  )
  return {
    id,
    persona: normalizarCodigo(persona),
    fecha,
    nacimiento,
    edad,
    escolaridad,
    naturales: dato.naturales as Naturales,
    detalle: leerDetalle(dato.detalle),
    corregidas: leerCorregidas(dato.corregidas),
    elecciones: dato.elecciones as Elecciones,
    creada,
    modificada,
    revision,
    cierre: leerCierre(dato.cierre),
  }
}
