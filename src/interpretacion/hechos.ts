import type { EvaluacionGuardada } from '../almacen/evaluacion'
import { SUBPRUEBAS, ubicar, type Subprueba } from '../contenido/subpruebas'
import {
  calificar,
  escribirNivelPerfil,
  esOrdenamiento,
  type FilaDePerfil,
  type Nivel,
  type Resultado,
  type ResultadoConBaremo,
  type ResultadoDeColumna,
  type Variable,
} from '../motor'
import { explicarFalta } from '../ui/resumen'
import { conMinuscula, enumerar } from '../ui/textos'

/** Dónde cae una puntuación en el perfil. `dudosa`: lo impreso la deja a caballo del 6 y el 7. */
export type Lugar = 'alta' | 'normal' | 'baja' | 'dudosa'

export interface Puntuacion {
  readonly variable: Variable
  readonly subprueba: Subprueba
  readonly estado: FilaDePerfil['estado']
  readonly natural: number | null
  /** «3», «entre 8 y 10», «por debajo de 4» o por qué no tiene nivel. */
  readonly nivel: string
  /** Si tiene un nivel en el perfil. */
  readonly ubicada: boolean
  readonly lugar: Lugar | null
}

/** Lo que las reglas pueden mirar: la evaluación, su resultado y el perfil ya leído. */
export interface Hechos {
  readonly evaluacion: EvaluacionGuardada
  readonly resultado: Resultado
  /** `null` si la persona queda fuera de los grupos normativos. */
  readonly baremo: ResultadoConBaremo | null
  /** Las puntuaciones que pide su grupo, en el orden de las hojas de registro. */
  readonly perfil: readonly Puntuacion[]
}

const esBajo = (nivel: Nivel) => nivel.startsWith('Alteración')

function lugarDe(niveles: readonly Nivel[]): Lugar | null {
  if (niveles.length === 0) return null
  if (niveles.every(esBajo)) return 'baja'
  if (niveles.some(esBajo)) return 'dudosa'
  return niveles.every((nivel) => nivel === 'Normal alto') ? 'alta' : 'normal'
}

const SIN_NIVEL: Partial<Record<FilaDePerfil['estado'], string>> = {
  pendiente: 'por decidir',
  'sin-celda': 'sin celda',
  'sin-valor': 'sin valor',
}

/**
 * Una lista de Ordenamiento no lograda en cinco ensayos no tiene celda en el perfil, pero el manual
 * le da código 0, el peor: aquí cuenta como baja.
 */
const noSeLogro = ({ variable, natural }: FilaDePerfil) => esOrdenamiento(variable) && natural === 0

const ORDEN = SUBPRUEBAS.flatMap(({ tareas }) =>
  tareas.flatMap(({ puntuaciones }) => puntuaciones.map(({ variable }) => variable)),
)

export function leerHechos(evaluacion: EvaluacionGuardada): Hechos {
  const resultado = calificar(evaluacion)
  const baremo = resultado.tipo === 'con-baremo' ? resultado : null
  const perfil = ORDEN.flatMap((variable): Puntuacion[] => {
    const fila = baremo?.perfil.find((una) => una.variable === variable)
    if (!fila) return []
    const { estado, natural, nivel, niveles } = fila
    return [
      {
        variable,
        subprueba: ubicar(variable).subprueba,
        estado,
        natural,
        nivel: nivel
          ? escribirNivelPerfil(nivel)
          : noSeLogro(fila)
            ? 'no lograda'
            : (SIN_NIVEL[estado] ?? 'sin dato'),
        ubicada: niveles.length > 0,
        lugar: noSeLogro(fila) ? 'baja' : lugarDe(niveles),
      },
    ]
  })
  return { evaluacion, resultado, baremo, perfil }
}

export const puntuacion = ({ perfil }: Hechos, variable: Variable): Puntuacion | undefined =>
  perfil.find((una) => una.variable === variable)

export const lugar = (hechos: Hechos, variable: Variable): Lugar | null =>
  puntuacion(hechos, variable)?.lugar ?? null

/** Si está en 7 o más, sin dudas. */
export const estaBien = ({ lugar: suyo }: Puntuacion): boolean => suyo === 'normal' || suyo === 'alta'

export const esBaja = ({ lugar: suyo }: Puntuacion): boolean => suyo === 'baja'

/** Por qué un área o el total no tienen normalizada, dicho para un informe. */
export function porQueFalta(baremo: ResultadoConBaremo, columna: ResultadoDeColumna): string {
  if (columna.estado === 'pendiente') return 'Queda una decisión por tomar'
  if (columna.estado === 'sin-valor') return 'Quien califica la dejó en blanco ante una errata'
  return explicarFalta(baremo, columna)
}

/** Junta las puntuaciones de cada subprueba, en el orden del protocolo. */
export const porSubprueba = (puntuaciones: readonly Puntuacion[]) =>
  SUBPRUEBAS.map((subprueba) => ({
    subprueba,
    suyas: puntuaciones.filter((una) => una.subprueba === subprueba),
  })).filter(({ suyas }) => suyas.length > 0)

/** «perseveraciones», «lista 1», «aciertos de 40 − 3». El nombre de la subprueba va aparte. */
export function nombrarSuelta(variable: Variable): string {
  const { tarea, rotulo } = ubicar(variable)
  if (!tarea.nombre) return conMinuscula(rotulo)
  // Con una sola puntuación por tarea, el nombre de la tarea ya la señala.
  if (tarea.puntuaciones.length === 1) return conMinuscula(tarea.nombre)
  return `${conMinuscula(rotulo)} de ${tarea.nombre.replace(/^[AB]: /, '')}`
}

/** «aciertos (3) y perseveraciones (1)»: entre paréntesis, el nivel del perfil. */
export const conNivel = (suyas: readonly Puntuacion[]): string =>
  enumerar(suyas.map(({ variable, nivel }) => `${nombrarSuelta(variable)} (${nivel})`))

/** «Clasificación de cartas: aciertos (3) y perseveraciones (1); Torre de Hanoi: …» */
export const listar = (puntuaciones: readonly Puntuacion[]): string =>
  porSubprueba(puntuaciones)
    .map(({ subprueba, suyas }) => `${subprueba.nombre}: ${conNivel(suyas)}`)
    .join('; ')
