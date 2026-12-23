import { cifrar, descifrar, type Cifrado } from './cifrado'
import { leerEvaluacion, type EvaluacionGuardada } from './evaluacion'

const FORMATO = 'copia-banfe2'
/** Sube cuando cambia la forma de una evaluación. Las anteriores se siguen leyendo. */
const VERSION = 2

interface Cabecera {
  formato: typeof FORMATO
  version: number
  creada: string
}

/** Contenido de un archivo de copia, todavía sin comprobar por dentro. */
export type Archivo = Cabecera &
  ({ cifrado: Cifrado } | { cifrado: null; evaluaciones: unknown })

/** Lo que se firma junto con el contenido cifrado: nadie puede cambiarle la fecha. */
const asociado = ({ formato, version, creada }: Cabecera) => `${formato}/${version}/${creada}`

/** Los nombres empiezan igual que los que `.gitignore` y la revisión previa bloquean. */
export function nombrarCopia(creada: string, cifrada: boolean): string {
  return `${FORMATO}-${creada.slice(0, 10)}${cifrada ? '-cifrada' : ''}.json`
}

export async function escribirCopia(
  evaluaciones: readonly EvaluacionGuardada[],
  clave: string | null,
): Promise<{ nombre: string; texto: string; creada: string }> {
  const creada = new Date().toISOString()
  const cabecera: Cabecera = { formato: FORMATO, version: VERSION, creada }
  const archivo: Archivo =
    clave === null
      ? { ...cabecera, cifrado: null, evaluaciones }
      : {
          ...cabecera,
          cifrado: await cifrar(JSON.stringify(evaluaciones), clave, asociado(cabecera)),
        }
  return {
    nombre: nombrarCopia(creada, clave !== null),
    texto: JSON.stringify(archivo, null, clave === null ? 2 : undefined),
    creada,
  }
}

/** Reconoce el archivo antes de pedir la contraseña. */
export function leerArchivo(texto: string): Archivo {
  let dato: unknown
  try {
    dato = JSON.parse(texto)
  } catch {
    throw new TypeError('El archivo no es una copia de seguridad: no se puede leer')
  }
  const archivo = dato as Partial<Archivo> | null
  if (
    typeof archivo !== 'object' ||
    archivo?.formato !== FORMATO ||
    typeof archivo.creada !== 'string'
  ) {
    throw new TypeError('El archivo no es una copia de seguridad de esta aplicación')
  }
  if (typeof archivo.version !== 'number' || archivo.version > VERSION) {
    throw new TypeError('La copia es de una versión más nueva: recarga la aplicación y repite')
  }
  return archivo as Archivo
}

/** Abre la copia y comprueba cada evaluación. Si una falla, no se importa ninguna. */
export async function abrirCopia(
  archivo: Archivo,
  clave: string | null,
): Promise<EvaluacionGuardada[]> {
  const lista: unknown = archivo.cifrado
    ? JSON.parse(await descifrar(archivo.cifrado, clave ?? '', asociado(archivo)))
    : archivo.evaluaciones
  if (!Array.isArray(lista)) throw new TypeError('La copia no trae una lista de evaluaciones')
  return lista.map((dato, i) => {
    try {
      return leerEvaluacion(dato)
    } catch (fallo) {
      const causa = fallo instanceof Error ? fallo.message : String(fallo)
      throw new TypeError(`La evaluación ${i + 1} de la copia está dañada: ${causa}`)
    }
  })
}

/** Con cuál quedarse si una evaluación está en los dos sitios y no es igual. */
export type Criterio = 'reciente' | 'copia' | 'navegador'

export interface PlanDeImportacion {
  nuevas: EvaluacionGuardada[]
  iguales: EvaluacionGuardada[]
  distintas: { copia: EvaluacionGuardada; navegador: EvaluacionGuardada }[]
}

export function planearImportacion(
  copia: readonly EvaluacionGuardada[],
  navegador: readonly EvaluacionGuardada[],
): PlanDeImportacion {
  const plan: PlanDeImportacion = { nuevas: [], iguales: [], distintas: [] }
  for (const evaluacion of copia) {
    const actual = navegador.find(({ id }) => id === evaluacion.id)
    if (!actual) plan.nuevas.push(evaluacion)
    else if (actual.modificada === evaluacion.modificada) plan.iguales.push(evaluacion)
    else plan.distintas.push({ copia: evaluacion, navegador: actual })
  }
  return plan
}

/** Evaluaciones que hay que escribir para aplicar el plan. */
export function resolverImportacion(
  { nuevas, distintas }: PlanDeImportacion,
  criterio: Criterio,
): EvaluacionGuardada[] {
  const reemplazos = distintas
    .filter(({ copia, navegador }) =>
      criterio === 'reciente'
        ? Date.parse(copia.modificada) > Date.parse(navegador.modificada)
        : criterio === 'copia',
    )
    .map(({ copia }) => copia)
  return [...nuevas, ...reemplazos]
}
