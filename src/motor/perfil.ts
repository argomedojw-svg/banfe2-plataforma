import type { NivelPerfil } from './clasificar'
import { citarTabla } from './datos'
import {
  reunirOpciones,
  resolver,
  estaTomada,
  type DecisionPendiente,
  type DecisionTomada,
  type Elecciones,
} from './decisiones'
import { errataPerfil } from './erratas'
import type { Errata, GrupoNormativo } from './tipos'
import { esOrdenamiento, type Variable } from './variables'

export interface CeldaDelPerfil {
  nivel: number
  impreso: string
}

export type Ubicacion =
  | {
      estado: 'ubicada'
      nivel: NivelPerfil
      /** Celdas impresas que contienen el valor. */
      celdas: CeldaDelPerfil[]
      decision: DecisionTomada | null
      /** Errata que se avisa sin preguntar: el valor cae en dos celdas y se da el intervalo. */
      errata: Errata | null
    }
  | { estado: 'pendiente'; decision: DecisionPendiente }
  | { estado: 'sin-valor'; decision: DecisionTomada }
  /** El perfil impreso no trae ninguna celda para ese valor. */
  | { estado: 'sin-celda'; motivo: string }

interface Celda {
  nivel: number
  impreso: string
  min: number
  max: number
}

function leerCeldas(grupo: GrupoNormativo, variable: Variable): Celda[] {
  const columna = grupo.perfil[variable]
  if (!columna) throw new Error(`El perfil de ${grupo.id} no trae ${variable}`)
  return Object.entries(columna).flatMap(([nivel, { impreso, min, max }]) =>
    min === null ? [] : [{ nivel: Number(nivel), impreso, min, max: max ?? Infinity }],
  )
}

/**
 * Un valor puede quedar más allá de la última celda impresa. Solo se sabe de qué lado cae
 * si esa celda está en un extremo del perfil.
 */
function masAlla(celdas: readonly Celda[], valor: number): NivelPerfil | null {
  const niveles = celdas.map(({ nivel }) => nivel)
  const peor = Math.min(...niveles)
  const mejor = Math.max(...niveles)
  const minimo = Math.min(...celdas.map(({ min }) => min))
  const maximo = Math.max(...celdas.map(({ max }) => max))
  const vecinas =
    valor < minimo
      ? celdas.filter(({ min }) => min === minimo)
      : valor > maximo
        ? celdas.filter(({ max }) => max === maximo)
        : []
  if (vecinas.some(({ nivel }) => nivel === peor)) return { tipo: 'menor', limite: peor }
  if (vecinas.some(({ nivel }) => nivel === mejor)) return { tipo: 'mayor', limite: mejor }
  return null
}

/** Ubica una puntuación natural en el perfil del grupo (media 10, DE 3). */
export function ubicarEnPerfil(
  grupo: GrupoNormativo,
  variable: Variable,
  valor: number,
  elecciones: Elecciones,
): Ubicacion {
  if (esOrdenamiento(variable) && valor === 0) {
    // 0 no es menos ensayos que 1: es no haberlo logrado. No se compara con las celdas.
    return {
      estado: 'sin-celda',
      motivo: 'El perfil no tiene celda para una lista no lograda y el manual no indica cómo marcarla',
    }
  }

  const celdas = leerCeldas(grupo, variable)
  const halladas = celdas.filter(({ min, max }) => valor >= min && valor <= max)
  const niveles = halladas.map(({ nivel }) => nivel)
  const enCeldas = halladas.map(({ nivel, impreso }) => ({ nivel, impreso }))
  const lectura = errataPerfil(grupo.id, variable, valor)

  if (niveles.length > 1 || (niveles.length === 1 && !lectura)) {
    return {
      estado: 'ubicada',
      nivel: { tipo: 'celda', desde: Math.min(...niveles), hasta: Math.max(...niveles) },
      celdas: enCeldas,
      decision: null,
      errata: lectura?.errata ?? null,
    }
  }
  if (!lectura) {
    const nivel = masAlla(celdas, valor)
    return nivel
      ? { estado: 'ubicada', nivel, celdas: [], decision: null, errata: null }
      : { estado: 'sin-celda', motivo: 'El perfil impreso no trae ninguna celda con ese valor' }
  }

  const { errata, celda } = lectura
  const propuestos = celda && valor >= celda.min && valor <= celda.max ? [celda.nivel] : []
  const decision = resolver(
    {
      id: `perfil:${grupo.id}:${variable}:${valor}`,
      clase: 'perfil',
      puntuaciones: [variable],
      valor,
      tabla: citarTabla('del perfil', grupo),
      impreso: errata.impreso,
      propuesto: errata.propuesto,
      motivo: errata.motivo,
      opciones: reunirOpciones(niveles, propuestos),
      admite: { min: 1, max: 19 },
    },
    elecciones,
  )
  if (!estaTomada(decision)) return { estado: 'pendiente', decision }
  if (typeof decision.eleccion !== 'number') return { estado: 'sin-valor', decision }
  return {
    estado: 'ubicada',
    nivel: { tipo: 'celda', desde: decision.eleccion, hasta: decision.eleccion },
    celdas: enCeldas,
    decision,
    errata: null,
  }
}
