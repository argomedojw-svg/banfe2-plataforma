import type { EvaluacionGuardada } from '../almacen/evaluacion'
import {
  calificar,
  describirGrupo,
  LISTA_DE_VARIABLES,
  NOMBRE_COLUMNA,
  tablaA,
  tablaB,
  variablesDelGrupo,
  type Resultado,
  type ResultadoConBaremo,
  type ResultadoDeColumna,
  type Variable,
} from '../motor'
import { contar, enumerar, escribirDia } from './textos'

export interface Resumen {
  resultado: Resultado
  /** Puntuaciones que se piden. Sin baremo se pueden registrar las 45. */
  pedidas: Variable[]
  registradas: number
  /** En qué punto está, en una línea. */
  situacion: string
}

export function resumir(evaluacion: EvaluacionGuardada): Resumen {
  const resultado = calificar(evaluacion)
  const pedidas =
    resultado.tipo === 'con-baremo'
      ? variablesDelGrupo(resultado.grupo).map(({ variable }) => variable)
      : LISTA_DE_VARIABLES
  const registradas = pedidas.filter((variable) => variable in evaluacion.naturales).length
  const base = { resultado, pedidas, registradas }

  const imposibles = resultado.avisos.filter(({ clase }) => clase === 'imposible').length
  const pendientes = resultado.tipo === 'con-baremo' ? resultado.pendientes.length : 0
  if (evaluacion.cierre) return { ...base, situacion: 'Cerrada' }
  if (registradas === 0) return { ...base, situacion: 'Sin puntuaciones' }
  if (imposibles > 0) {
    const cuantos = contar(imposibles, 'valor que no puede ser', 'valores que no pueden ser')
    return { ...base, situacion: `Hay ${cuantos}` }
  }
  if (resultado.tipo !== 'con-baremo') {
    return { ...base, situacion: `Sin baremo. Registradas ${registradas}` }
  }
  if (registradas < pedidas.length) {
    return { ...base, situacion: `Registradas ${registradas} de ${pedidas.length}` }
  }
  if (pendientes > 0) {
    return { ...base, situacion: `${pendientes === 1 ? 'Falta' : 'Faltan'} ${contar(pendientes, 'decisión', 'decisiones')}` }
  }
  return { ...base, situacion: 'Lista para cerrar' }
}

/** Los datos de la cabecera del protocolo, ya escritos. */
export function datosDe(
  { fecha, edad, escolaridad }: EvaluacionGuardada,
  resultado: Resultado,
): readonly (readonly [rotulo: string, valor: string])[] {
  const comunes = [
    ...(fecha ? [['Evaluación', escribirDia(fecha)] as const] : []),
    ['Edad', contar(edad, 'año', 'años')],
    ['Escolaridad', escolaridad === null ? 'sin registrar' : contar(escolaridad, 'año', 'años')],
  ] as const
  if (resultado.tipo !== 'con-baremo') return [...comunes, ['Grupo normativo', 'sin baremo']]
  const { grupo } = resultado
  const tablas = new Set([tablaA(grupo.id), tablaB(grupo.id, 'OM'), tablaB(grupo.id, 'TOTAL')])
  return [
    ...comunes,
    ['Grupo normativo', describirGrupo(grupo)],
    ['Tablas del manual', enumerar([...tablas])],
  ]
}

/** Por qué una columna no tiene normalizada. */
export function explicarFalta(
  { areas }: ResultadoConBaremo,
  { columna, estado }: ResultadoDeColumna,
): string {
  if (estado === 'pendiente') return 'Falta una decisión tuya'
  if (estado === 'sin-valor') return 'La dejaste sin normalizada'
  if (columna === 'TOTAL') {
    const incompletas = (['OM', 'PFA', 'DL'] as const).filter(
      (area) => areas[area].estado === 'incompleta',
    )
    const nombres = enumerar(incompletas.map((area) => NOMBRE_COLUMNA[area].toLowerCase()))
    return `Incompleta: ${incompletas.length === 1 ? 'falta el área' : 'faltan las áreas'} ${nombres}`
  }
  const { sumandos } = areas[columna]
  const cuantas = (ausencia: string) => sumandos.filter((s) => s.estado === ausencia).length
  const motivos = (
    [
      [cuantas('sin-registrar'), 'puntuación sin registrar', 'puntuaciones sin registrar'],
      [cuantas('no-aplicada'), 'puntuación no aplicada', 'puntuaciones no aplicadas'],
      [cuantas('imposible'), 'valor que no puede ser', 'valores que no pueden ser'],
      [cuantas('sin-valor'), 'puntuación sin código', 'puntuaciones sin código'],
    ] as const
  ).filter(([cantidad]) => cantidad > 0)
  return `Incompleta: ${enumerar(motivos.map(([cantidad, uno, varios]) => contar(cantidad, uno, varios)))}`
}
