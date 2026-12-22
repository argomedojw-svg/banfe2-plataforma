import { citarTabla, enRango, escribirRango, tablaA } from './datos'
import {
  reunirOpciones,
  resolver,
  estaTomada,
  type DecisionPendiente,
  type DecisionTomada,
  type Elecciones,
} from './decisiones'
import { errataA, type ErrataA } from './erratas'
import type { Codigo, FilaA, GrupoNormativo, Rango } from './tipos'
import { esOrdenamiento, type Variable } from './variables'

export type Codificacion =
  | {
      estado: 'codificada'
      codigo: 0 | Codigo
      /** Celda en la que cae. `null` si el código no sale de una celda. */
      rango: Rango | null
      decision: DecisionTomada | null
    }
  | { estado: 'pendiente'; decision: DecisionPendiente }
  /** Quien califica decidió dejarla sin código. */
  | { estado: 'sin-valor'; decision: DecisionTomada }

const CODIGOS: readonly Codigo[] = [1, 2, 3, 4, 5]

function codigosDe(fila: FilaA, valor: number): Codigo[] {
  return CODIGOS.filter((codigo) => {
    const rango = fila[codigo - 1]
    return rango != null && enRango(valor, rango)
  })
}

function corregirFila(fila: FilaA, celda: ErrataA['celda']): FilaA {
  if (!celda) return fila
  return fila.map((rango, i) =>
    i === celda.codigo - 1 ? { min: celda.min, max: celda.max } : rango,
  )
}

function escribirFila(fila: FilaA): string {
  return CODIGOS.map((codigo) => {
    const rango = fila[codigo - 1]
    return `${codigo}: ${rango ? escribirRango(rango) : 'en blanco'}`
  }).join(' · ')
}

function motivoSinCodigo(variable: Variable, valor: number): string {
  if (valor < 0) {
    return 'El manual admite puntuaciones negativas (cap. 4, «Juego de cartas»), pero la tabla no las codifica'
  }
  if (variable === 'hanoi3_movimientos' || variable === 'hanoi4_movimientos') {
    return 'La tabla empieza en el mínimo para completar la torre. Si la tarea se suspendió, el manual no indica qué código corresponde'
  }
  return 'Ninguna celda de la fila incluye ese valor'
}

/** Busca el código de una puntuación en la tabla A del grupo. */
export function codificar(
  grupo: GrupoNormativo,
  variable: Variable,
  valor: number,
  elecciones: Elecciones,
): Codificacion {
  // Lista no lograda en cinco ensayos: natural 0 y código 0 (cap. 4 y figura 4-1).
  if (esOrdenamiento(variable) && valor === 0) {
    return { estado: 'codificada', codigo: 0, rango: null, decision: null }
  }

  const fila = grupo.tablaA[variable]
  if (!fila) throw new Error(`La tabla A de ${grupo.id} no codifica ${variable}`)

  const errata = errataA(grupo.id, variable, valor)
  const impresos = codigosDe(fila, valor)
  const [unico] = impresos
  if (!errata && impresos.length === 1 && unico !== undefined) {
    return { estado: 'codificada', codigo: unico, rango: fila[unico - 1] ?? null, decision: null }
  }

  const propuestos = errata?.celda ? codigosDe(corregirFila(fila, errata.celda), valor) : []
  const decision = resolver(
    {
      id: `codigo:${grupo.id}:${variable}:${valor}`,
      clase: 'codigo',
      puntuaciones: [variable],
      valor,
      tabla: citarTabla(tablaA(grupo.id), grupo),
      impreso: errata?.errata.impreso ?? escribirFila(fila),
      propuesto: errata?.errata.propuesto ?? null,
      motivo: errata?.errata.motivo ?? motivoSinCodigo(variable, valor),
      opciones: reunirOpciones(impresos, propuestos),
      admite: { min: 1, max: 5 },
    },
    elecciones,
  )
  if (!estaTomada(decision)) return { estado: 'pendiente', decision }

  const elegido = CODIGOS.find((codigo) => codigo === decision.eleccion)
  if (elegido === undefined) return { estado: 'sin-valor', decision }
  const celda = corregirFila(fila, errata?.celda ?? null)[elegido - 1] ?? null
  return {
    estado: 'codificada',
    codigo: elegido,
    rango: celda && enRango(valor, celda) ? celda : null,
    decision,
  }
}
