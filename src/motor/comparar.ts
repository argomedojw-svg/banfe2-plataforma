import type { FilaDePerfil, ResultadoConBaremo, ResultadoDeColumna } from './calificar'
import type { Columna } from './tipos'
import { LISTA_DE_VARIABLES, type Variable } from './variables'

export interface CambioDeColumna {
  antes: ResultadoDeColumna
  despues: ResultadoDeColumna
  /** Puntos normalizados. `null` si alguna no tiene un valor exacto en la tabla. */
  diferencia: number | null
  cambiaDeNivel: boolean
}

export interface CambioDePuntuacion {
  variable: Variable
  /** `null`: no se pide en el grupo de esa evaluación. */
  antes: FilaDePerfil | null
  despues: FilaDePerfil | null
}

export interface Comparacion {
  columnas: Record<Columna, CambioDeColumna>
  puntuaciones: CambioDePuntuacion[]
  /** Si cambia el grupo, cada evaluación se compara con personas distintas. */
  mismoGrupo: boolean
}

function compararColumna(
  antes: ResultadoDeColumna,
  despues: ResultadoDeColumna,
): CambioDeColumna {
  const [a, b] = [antes.normalizada, despues.normalizada]
  return {
    antes,
    despues,
    diferencia: a?.tipo === 'exacta' && b?.tipo === 'exacta' ? b.valor - a.valor : null,
    cambiaDeNivel:
      antes.niveles.length > 0 &&
      despues.niveles.length > 0 &&
      antes.niveles.join() !== despues.niveles.join(),
  }
}

/** Enfrenta dos evaluaciones de la misma persona. No dice si el cambio es fiable: el manual no da con qué. */
export function comparar(antes: ResultadoConBaremo, despues: ResultadoConBaremo): Comparacion {
  const columna = (nombre: Columna) =>
    nombre === 'TOTAL'
      ? compararColumna(antes.total, despues.total)
      : compararColumna(antes.areas[nombre], despues.areas[nombre])
  const buscar = ({ perfil }: ResultadoConBaremo, variable: Variable) =>
    perfil.find((fila) => fila.variable === variable) ?? null
  return {
    columnas: { OM: columna('OM'), PFA: columna('PFA'), DL: columna('DL'), TOTAL: columna('TOTAL') },
    puntuaciones: LISTA_DE_VARIABLES.map((variable) => ({
      variable,
      antes: buscar(antes, variable),
      despues: buscar(despues, variable),
    })).filter((cambio) => cambio.antes !== null || cambio.despues !== null),
    mismoGrupo: antes.grupo.id === despues.grupo.id,
  }
}
