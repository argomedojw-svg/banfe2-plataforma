import { SUBPRUEBAS, type Subprueba } from '../../contenido/subpruebas'
import { saleDeLaHoja, segunLaHoja, type Registro } from '../../detalle/registro'
import type {
  Aviso,
  DecisionPendiente,
  DecisionTomada,
  Resultado,
  Sumando,
  Variable,
} from '../../motor'
import type { DatosDeFila } from './Fila'

export const variablesDe = ({ tareas }: Subprueba): Variable[] =>
  tareas.flatMap(({ puntuaciones }) => puntuaciones.map(({ variable }) => variable))

/** Deja solo las tareas y puntuaciones que se piden. */
export function filtrar(pedidas: ReadonlySet<Variable>): Subprueba[] {
  return SUBPRUEBAS.map((subprueba) => ({
    ...subprueba,
    tareas: subprueba.tareas
      .map((tarea) => ({
        ...tarea,
        puntuaciones: tarea.puntuaciones.filter(({ variable }) => pedidas.has(variable)),
      }))
      .filter(({ puntuaciones }) => puntuaciones.length > 0),
  })).filter(({ tareas }) => tareas.length > 0)
}

export type Reparto = (variable: Variable, rotulo: string) => DatosDeFila

/** Reparte los hallazgos del motor entre las casillas a las que se refieren. */
export function repartir(
  resultado: Resultado,
  orden: readonly Variable[],
  registrado: Registro,
): Reparto {
  const sumandos = new Map<Variable, Sumando>()
  const decisiones: (DecisionPendiente | DecisionTomada)[] = []
  if (resultado.tipo === 'con-baremo') {
    const { OM, PFA, DL } = resultado.areas
    for (const sumando of [OM, PFA, DL].flatMap((area) => area.sumandos)) {
      sumandos.set(sumando.variable, sumando)
    }
    decisiones.push(...resultado.pendientes, ...resultado.tomadas)
  }
  // Un aviso sobre varias puntuaciones se escribe una vez, junto a la última de ellas.
  const ultima = (aviso: Aviso) =>
    orden.findLast((variable) => aviso.puntuaciones.includes(variable))
  return (variable, rotulo) => ({
    variable,
    rotulo,
    natural: registrado.naturales[variable],
    sumando: sumandos.get(variable) ?? null,
    segunLaHoja: segunLaHoja(registrado, variable),
    origen: registrado.corregidas.includes(variable)
      ? 'corregida'
      : saleDeLaHoja(registrado, variable)
        ? 'calculada'
        : null,
    avisos: resultado.avisos.filter(
      (aviso) => aviso.clase !== 'no-corresponde' && ultima(aviso) === variable,
    ),
    decisiones: decisiones.filter(({ puntuaciones }) => puntuaciones.includes(variable)),
  })
}
