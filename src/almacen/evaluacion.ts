import { SIN_APLICAR, type Aplicacion } from '../aplicar/aplicacion'
import { SIN_DETALLE, type Registro } from '../detalle/registro'
import type { Borrador } from '../informe/borrador'
import {
  escribirNormalizada,
  type Columna,
  type Evaluacion,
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
  /** Cronómetros, pausas y observaciones de la aplicación. */
  aplicacion: Aplicacion
  /** Lo que se reescribió del informe. */
  informe: Borrador
}

/** Una evaluación sin nada anotado. También completa las guardadas antes de que esto existiera. */
export const EN_BLANCO = {
  naturales: {},
  ...SIN_DETALLE,
  elecciones: {},
  cierre: null,
  aplicacion: SIN_APLICAR,
  informe: {},
} satisfies Partial<EvaluacionGuardada>

export type DatosDePersona = Pick<
  EvaluacionGuardada,
  'persona' | 'fecha' | 'nacimiento' | 'edad' | 'escolaridad'
>

export function crearEvaluacion(datos: DatosDePersona): EvaluacionGuardada {
  const ahora = new Date().toISOString()
  return {
    ...EN_BLANCO,
    ...datos,
    id: crypto.randomUUID(),
    creada: ahora,
    modificada: ahora,
    revision: 0,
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
