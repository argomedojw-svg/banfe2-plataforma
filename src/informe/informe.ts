/** El informe se compone una sola vez: la pantalla, el papel y la copia dicen lo mismo. */
import { claseDe } from '../almacen'
import type { EvaluacionGuardada } from '../almacen/evaluacion'
import { nombrarTarea, SUBPRUEBAS, ubicar } from '../contenido/subpruebas'
import { interpretar, type Interpretacion } from '../interpretacion'
import { leerHechos, porQueFalta } from '../interpretacion/hechos'
import {
  escribirNormalizada,
  NOMBRE_COLUMNA,
  type Columna,
  type Natural,
  type ResultadoConBaremo,
  type Variable,
} from '../motor'
import { datosDe } from '../ui/resumen'
import { escribirNumero } from '../ui/textos'
import {
  INTERPRETACION,
  MARCA_DE_BORRADOR,
  siEstaVacio,
  TITULOS,
  type IdDeApartado,
} from './borrador'

export interface FilaDeTotal {
  readonly columna: Columna
  readonly rotulo: string
  readonly natural: string
  readonly normalizada: string
  /** El nivel, o por qué no lo tiene. */
  readonly nivel: string
}

export interface FilaDePuntuacion {
  readonly variable: Variable
  readonly tarea: string
  readonly rotulo: string
  readonly natural: string
  /** `null` sin baremo: ni se codifica ni tiene lugar en el perfil. */
  readonly baremo: { readonly codigo: string; readonly perfil: string } | null
}

export interface Informe extends Interpretacion {
  readonly datos: readonly (readonly [rotulo: string, valor: string])[]
  /** Vacío sin baremo. */
  readonly totales: readonly FilaDeTotal[]
  readonly puntuaciones: readonly FilaDePuntuacion[]
}

/** Lo que se registró y, si hizo falta redondear, con qué se calculó: «30.4 a 30». */
function escribirRegistrado(registrado: Natural | undefined, usado: number | null): string {
  if (registrado === undefined) return 'sin registrar'
  if (registrado === 'no-aplicada') return 'no aplicada'
  const escrito = escribirNumero(registrado)
  return usado === null || usado === registrado ? escrito : `${escrito} a ${escribirNumero(usado)}`
}

function filasDeTotales(baremo: ResultadoConBaremo): FilaDeTotal[] {
  const columnas = [baremo.areas.OM, baremo.areas.PFA, baremo.areas.DL, baremo.total]
  return columnas.map((suya) => ({
    columna: suya.columna,
    rotulo: suya.columna === 'TOTAL' ? 'Total de la batería' : NOMBRE_COLUMNA[suya.columna],
    natural: suya.natural === null ? '–' : escribirNumero(suya.natural),
    normalizada: suya.normalizada ? escribirNormalizada(suya.normalizada) : '–',
    nivel: suya.niveles.join(' o ') || porQueFalta(baremo, suya),
  }))
}

/** El código con el que entra en la suma. */
function escribirCodigo({ areas }: ResultadoConBaremo, variable: Variable): string {
  const suyo = [areas.OM, areas.PFA, areas.DL]
    .flatMap(({ sumandos }) => sumandos)
    .find((sumando) => sumando.variable === variable)
  if (!suyo) return '–'
  return suyo.via === 'directa' ? 'directa' : String(suyo.codigo ?? '–')
}

export function componerInforme(evaluacion: EvaluacionGuardada): Informe {
  const { id, persona, naturales } = evaluacion
  const { resultado, baremo, perfil } = leerHechos(evaluacion)
  const clase = claseDe(id)
  const describir = (variable: Variable, usado: number | null) => ({
    variable,
    tarea: nombrarTarea(variable),
    rotulo: ubicar(variable).rotulo,
    natural: escribirRegistrado(naturales[variable], usado),
  })
  const registradas = SUBPRUEBAS.flatMap(({ tareas }) =>
    tareas.flatMap(({ puntuaciones }) => puntuaciones.map(({ variable }) => variable)),
  ).filter((variable) => variable in naturales)

  return {
    ...interpretar(evaluacion),
    datos: [
      ['Código', persona],
      ...(clase === 'practica' ? [['Persona', 'ficticia: es un ejemplo simulado'] as const] : []),
      ...datosDe(evaluacion, resultado),
    ],
    totales: baremo ? filasDeTotales(baremo) : [],
    puntuaciones: baremo
      ? perfil.map(({ variable, natural, nivel }) => ({
          ...describir(variable, natural),
          baremo: { codigo: escribirCodigo(baremo, variable), perfil: nivel },
        }))
      : registradas.map((variable) => ({ ...describir(variable, null), baremo: null })),
  }
}

/** Todo el informe como texto corriente, para pegarlo en un procesador de textos. */
export function escribirInforme(evaluacion: EvaluacionGuardada): string {
  const { datos, totales, puntuaciones, propuestas, advertencias } = componerInforme(evaluacion)
  const leer = (id: IdDeApartado) =>
    (evaluacion.informe[id]?.texto ?? propuestas[id]).trim() || siEstaVacio(id)
  const seccion = (titulo: string, cuerpo: string) => `${titulo.toUpperCase()}\n\n${cuerpo}`
  const apartado = (id: IdDeApartado) => seccion(TITULOS[id], leer(id))

  return [
    `INFORME DE LA EVALUACIÓN CON LA BANFE-2\n${MARCA_DE_BORRADOR}`,
    seccion('Datos', datos.map(([rotulo, valor]) => `${rotulo}: ${valor}`).join('\n')),
    apartado('motivo'),
    apartado('pruebas'),
    seccion(
      'Resultados',
      totales.length > 0
        ? totales
            .map(
              ({ rotulo, natural, normalizada, nivel }) =>
                `${rotulo}: natural ${natural}, normalizada ${normalizada}. ${nivel}`,
            )
            .join('\n')
        : 'Sin baremo: solo hay puntuaciones naturales, en el anexo.',
    ),
    seccion(
      'Interpretación',
      INTERPRETACION.map((id, i) => `${i + 1}. ${TITULOS[id]}\n\n${leer(id)}`).join('\n\n'),
    ),
    apartado('observaciones'),
    apartado('cuestionario'),
    seccion(TITULOS.advertencias, advertencias),
    seccion(
      'Anexo: puntuaciones por subprueba',
      puntuaciones
        .map(({ tarea, rotulo, natural, baremo }) => {
          const calculado = baremo ? `, código ${baremo.codigo}, perfil ${baremo.perfil}` : ''
          return `${tarea}. ${rotulo}: ${natural}${calculado}`
        })
        .join('\n') || 'Todavía no hay puntuaciones registradas.',
    ),
  ].join('\n\n\n')
}
