import type { IdSubprueba } from '../contenido/tipos'
import type { Naturales } from '../motor'
import { subpruebasDe, type Protocolo } from '../practica/laboratorio/clave'
import { buscarPersona, type PersonaCompleta } from '../practica/personas'
import type { Intento, RetoHecho } from './base'
import { ultimoReto } from './progreso'

type Intentos = readonly Intento[]

/** Una subprueba del simulacro y el último reto que se hizo de ella. */
export interface Tramo {
  subprueba: IdSubprueba
  intento: (Intento & { reto: RetoHecho }) | null
}

/** Las subpruebas de una persona inventada, en el orden en que se aplican. */
export const tramosDe = (intentos: Intentos, { id, grupo }: PersonaCompleta): Tramo[] =>
  subpruebasDe(grupo.id).map((subprueba) => {
    const ultimo = ultimoReto({ intentos }, subprueba, id)
    return { subprueba, intento: ultimo?.reto ? { ...ultimo, reto: ultimo.reto } : null }
  })

/** La primera que falta. `null` al terminar. */
export const siguienteDe = (intentos: Intentos, persona: PersonaCompleta): IdSubprueba | null =>
  tramosDe(intentos, persona).find(({ intento }) => !intento)?.subprueba ?? null

/** Las personas inventadas a las que ya se les aplicó algo, de la última a la primera. */
export function simulacrosDe(intentos: Intentos): PersonaCompleta[] {
  const conReto = intentos
    .filter(({ reto }) => reto)
    .sort((a, b) => b.fecha.localeCompare(a.fecha))
  return [...new Set(conReto.map(({ caso }) => caso))].flatMap(
    (caso) => (caso && buscarPersona(caso)) || [],
  )
}

/** Los totales que se escribieron, con el nombre que tienen en la hoja. */
function totalesDe(reto: RetoHecho): Readonly<Record<string, number | null>> {
  if (reto.subprueba === 'cartas') return { ...reto.registro.pie }
  if (reto.subprueba === 'laberintos') {
    const { atraviesa, sinSalida, promedio, redondeo } = reto.registro
    return { atraviesa, sinSalida, tiempo: redondeo === 'medio' ? promedio : redondeo }
  }
  return reto.registro.hoja.totales
}

/**
 * Lo que pasaría a la hoja de resumen con los registros de quien practica. Lo que dejó en blanco
 * no aparece, y un 0.5 exacto llega entero al motor: es él quien pide la decisión.
 */
export function naturalesDelSimulacro(intentos: Intentos, protocolo: Protocolo): Naturales {
  const hechos = tramosDe(intentos, protocolo)
  return Object.fromEntries(
    protocolo.hojas.flatMap(({ subprueba, porContar }) => {
      const reto = hechos.find((uno) => uno.subprueba === subprueba)?.intento?.reto
      const totales = reto ? totalesDe(reto) : {}
      return porContar.flatMap(({ variable, cuenta }) => {
        const total = totales[cuenta.clave] ?? null
        return total === null ? [] : [[variable, total]]
      })
    }),
  )
}
