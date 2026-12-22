import type { EvaluacionGuardada } from '../almacen/evaluacion'
import { calificar, LISTA_DE_VARIABLES, variablesDelGrupo, type Resultado, type Variable } from '../motor'
import { contar } from './textos'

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
