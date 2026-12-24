import { barajar, type Azar } from '../azar'
import type { Intento } from './base'

/** Con cuánta seguridad se contestó. Se pide antes de corregir. */
export type Seguridad = 'adivinando' | 'dudando' | 'segura'

export const SEGURIDADES: readonly Seguridad[] = ['adivinando', 'dudando', 'segura']

export interface RespuestaDada {
  bien: boolean
  seguridad: Seguridad
}

export const PREGUNTAS_POR_SESION = 10

type Intentos = readonly Intento[]

const conPreguntas = (intentos: Intentos) =>
  intentos.filter(({ preguntas }) => preguntas).sort((a, b) => a.fecha.localeCompare(b.fecha))

/** Lo último que se contestó a cada pregunta, con el momento de esa sesión. */
export function ultimasRespuestas(
  intentos: Intentos,
): Readonly<Record<string, RespuestaDada & { fecha: string }>> {
  return Object.fromEntries(
    conPreguntas(intentos).flatMap(({ preguntas = {}, fecha }) =>
      Object.entries(preguntas).map(([id, respuesta]) => [id, { ...respuesta, fecha }]),
    ),
  )
}

/**
 * Las que siguen mal, y salen de la lista al acertarlas. Primero las que se fallaron con seguridad:
 * quien duda va a comprobarlo; quien está seguro, no.
 */
export function misErrores(ids: readonly string[], intentos: Intentos): string[] {
  const ultimas = ultimasRespuestas(intentos)
  const peso = (id: string) => SEGURIDADES.indexOf(ultimas[id]!.seguridad)
  return ids.filter((id) => ultimas[id]?.bien === false).sort((a, b) => peso(b) - peso(a))
}

/** Hasta la mitad, errores por corregir; después, las que nunca salieron y las más antiguas. */
export function elegirPreguntas(
  ids: readonly string[],
  intentos: Intentos,
  cuantas: number = PREGUNTAS_POR_SESION,
  azar?: Azar,
): string[] {
  const ultimas = ultimasRespuestas(intentos)
  const nuevas = barajar(ids.filter((id) => !ultimas[id]), azar)
  const acertadas = ids
    .filter((id) => ultimas[id]?.bien)
    .sort((a, b) => ultimas[a]!.fecha.localeCompare(ultimas[b]!.fecha))
  const errores = misErrores(ids, intentos)
  const otras = [...nuevas, ...acertadas]
  const deErrores = Math.max(Math.ceil(cuantas / 2), cuantas - otras.length)
  const elegidas = errores.slice(0, deErrores)
  return barajar([...elegidas, ...otras.slice(0, cuantas - elegidas.length)], azar)
}

export type Veredicto = 'pocas' | 'exceso' | 'falta' | 'ajustada'

export interface Calibracion {
  /** Por cada seguridad, cuántas se contestaron así y cuántas salieron bien. */
  por: Readonly<Record<Seguridad, { total: number; bien: number }>>
  veredicto: Veredicto
}

/** Si la seguridad acompaña al acierto. Hacen falta varias respuestas para decir algo. */
export function calibrar(respuestas: readonly RespuestaDada[]): Calibracion {
  const contar = (seguridad: Seguridad) => {
    const suyas = respuestas.filter((una) => una.seguridad === seguridad)
    return { total: suyas.length, bien: suyas.filter(({ bien }) => bien).length }
  }
  const por = {
    adivinando: contar('adivinando'),
    dudando: contar('dudando'),
    segura: contar('segura'),
  }
  const { segura, adivinando } = por
  const veredicto =
    segura.total >= 5 && segura.bien / segura.total < 0.75
      ? 'exceso'
      : adivinando.total >= 5 && adivinando.bien / adivinando.total >= 0.7
        ? 'falta'
        : respuestas.length >= 15
          ? 'ajustada'
          : 'pocas'
  return { por, veredicto }
}

/** Todo lo contestado, también lo repetido: la calibración mira el hábito, no cada pregunta. */
export const todasLasRespuestas = (intentos: Intentos): RespuestaDada[] =>
  conPreguntas(intentos).flatMap(({ preguntas = {} }) => Object.values(preguntas))
