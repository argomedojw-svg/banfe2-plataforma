import { describe, expect, it } from 'vitest'
import type { Intento, RetoHecho } from '../src/estudio'
import {
  naturalesDelSimulacro,
  siguienteDe,
  simulacrosDe,
  tramosDe,
} from '../src/estudio/simulacro'
import { calificar, DATOS, ID_REDONDEO, type ResultadoConBaremo } from '../src/motor'
import { CASOS_DE_CARTAS } from '../src/practica/cartas/casos'
import type { Definicion } from '../src/practica/definicion'
import { FLUIDEZ } from '../src/practica/fluidez'
import { HANOI } from '../src/practica/hanoi'
import { JUEGO } from '../src/practica/juego'
import {
  buscarProtocolo,
  naturalesDe,
  resultadoDe,
  seCierra,
  type Protocolo,
} from '../src/practica/laboratorio/clave'
import { CASOS_DE_LABERINTOS } from '../src/practica/laberintos/casos'
import { METAMEMORIA } from '../src/practica/metamemoria'
import { ORDENAMIENTO } from '../src/practica/ordenamiento'
import { escribirId, traerCaso } from '../src/practica/personas'
import { REFRANES_EN_PRACTICA } from '../src/practica/refranes'
import { RESTA } from '../src/practica/resta'
import type { HojaConTotales } from '../src/practica/reto'
import { SEMANTICAS } from '../src/practica/semanticas'
import { SENALAMIENTO } from '../src/practica/senalamiento'
import { STROOP_A } from '../src/practica/stroop-a'
import { STROOP_B } from '../src/practica/stroop-b'
import { SUMA } from '../src/practica/suma'
import type { DatosDelCaso } from '../src/practica/tipos'
import { VISOESPACIAL } from '../src/practica/visoespacial'
import { perfectoDeCartas, perfectoDeLaberintos } from './registros'

/** El registro correcto de una persona, como lo deja el reto al terminar. */
const enVivo =
  <C extends DatosDelCaso, M, H extends HojaConTotales>({
    subprueba,
    casos,
    guion,
  }: Definicion<C, M, H>) =>
  (id: string) =>
    ({
      subprueba,
      registro: { hoja: guion(traerCaso(subprueba, casos, id)).at(-1)!.escena.hoja },
      tolerancia: 2,
    }) as unknown as RetoHecho

const PERFECTOS: Record<RetoHecho['subprueba'], (id: string) => RetoHecho> = {
  laberintos: (id) => ({
    subprueba: 'laberintos',
    registro: perfectoDeLaberintos(traerCaso('laberintos', CASOS_DE_LABERINTOS, id)),
    tolerancia: 2,
  }),
  cartas: (id) => ({
    subprueba: 'cartas',
    registro: perfectoDeCartas(traerCaso('cartas', CASOS_DE_CARTAS, id)),
    tardo: 0,
  }),
  senalamiento: enVivo(SENALAMIENTO),
  ordenamiento: enVivo(ORDENAMIENTO),
  resta: enVivo(RESTA),
  suma: enVivo(SUMA),
  semanticas: enVivo(SEMANTICAS),
  'stroop-a': enVivo(STROOP_A),
  fluidez: enVivo(FLUIDEZ),
  juego: enVivo(JUEGO),
  refranes: enVivo(REFRANES_EN_PRACTICA),
  hanoi: enVivo(HANOI),
  metamemoria: enVivo(METAMEMORIA),
  visoespacial: enVivo(VISOESPACIAL),
  'stroop-b': enVivo(STROOP_B),
}

let reloj = Date.UTC(2026, 11, 24)
const intento = (caso: string, reto: RetoHecho): Intento => ({
  id: `intento-${(reloj += 1000)}`,
  subprueba: reto.subprueba,
  caso,
  nivel: 'reto',
  fecha: new Date(reloj).toISOString(),
  terminado: true,
  reglas: {},
  reto,
})

const completo = ({ id, hojas }: Protocolo) =>
  hojas.map(({ subprueba }) => intento(id, PERFECTOS[subprueba](id)))

const calificarlo = (protocolo: Protocolo, intentos: Intento[], medio: 'baja' | 'sube') => {
  const { edad, escolaridad } = protocolo.persona
  const naturales = naturalesDelSimulacro(intentos, protocolo)
  const elecciones = { [ID_REDONDEO]: medio }
  return calificar({ edad, escolaridad, naturales, elecciones }) as ResultadoConBaremo
}

const PROTOCOLOS = DATOS.grupos.map(({ id }) => {
  for (let numero = 1; ; numero += 1) {
    const protocolo = buscarProtocolo(escribirId(id, numero))!
    if (seCierra(protocolo)) return protocolo
  }
})

describe('el registro perfecto llega al resultado correcto', () => {
  it.each(PROTOCOLOS.map((uno) => [uno.id, uno] as const))('%s', (_, protocolo) => {
    const intentos = completo(protocolo)
    expect(siguienteDe(intentos, protocolo)).toBeNull()
    for (const medio of ['baja', 'sube'] as const) {
      const correcto = resultadoDe(protocolo, naturalesDe(protocolo, medio)) as ResultadoConBaremo
      const suyo = calificarlo(protocolo, intentos, medio)
      // Una errata del perfil impreso deja algo por decidir, pero no toca los totales.
      expect(suyo.cerrable).toBe(correcto.cerrable)
      for (const area of ['OM', 'PFA', 'DL'] as const) {
        expect(suyo.areas[area].natural).toBe(correcto.areas[area].natural)
        expect(suyo.areas[area].normalizada).toEqual(correcto.areas[area].normalizada)
      }
      expect(suyo.total.natural).toBe(correcto.total.natural)
      expect(suyo.total.normalizada).toEqual(correcto.total.normalizada)
    }
  })
})

describe('un simulacro a medias', () => {
  const adulto = PROTOCOLOS.find(({ grupo }) => grupo.id === '31-55_esc10-24')!
  const todo = completo(adulto)

  it('sigue el orden del protocolo y cuenta el último reto de cada subprueba', () => {
    expect(siguienteDe([], adulto)).toBe('laberintos')
    expect(siguienteDe(todo.slice(0, 3), adulto)).toBe('resta')
    // Hacer una antes de tiempo no adelanta las que faltan.
    expect(siguienteDe([todo[0]!, todo[5]!], adulto)).toBe('senalamiento')
    const otra = intento(adulto.id, PERFECTOS.laberintos(adulto.id))
    expect(tramosDe([...todo, otra], adulto)[0]!.intento!.id).toBe(otra.id)
  })

  it('lo que quedó en blanco deja incompletas su área y el total', () => {
    const reto = todo.find(({ subprueba }) => subprueba === 'cartas')!.reto!
    if (reto.subprueba !== 'cartas') throw new Error('No es el de cartas')
    const { registro } = reto
    const sinTiempo = { ...reto, registro: { ...registro, pie: { ...registro.pie, tiempo: null } } }
    const suyo = calificarlo(adulto, [...todo, intento(adulto.id, sinTiempo)], 'baja')
    expect(suyo.areas.OM.estado).toBe('completa')
    expect(suyo.areas.DL.estado).toBe('incompleta')
    expect(suyo.total.estado).toBe('incompleta')
  })

  it('un 0.5 exacto espera la decisión de quien califica', () => {
    const reto = todo.find(({ subprueba }) => subprueba === 'refranes')!.reto!
    if (reto.subprueba !== 'refranes') throw new Error('No es el de refranes')
    const { hoja } = reto.registro
    const [aciertos] = Object.keys(hoja.totales).filter((clave) => /acierto/i.test(clave))
    const medio = { ...hoja, totales: { ...hoja.totales, [aciertos!]: 2.5 } }
    const otro = { ...reto, registro: { ...reto.registro, hoja: medio } }
    const naturales = naturalesDelSimulacro([...todo, intento(adulto.id, otro)], adulto)
    expect(naturales.refranes_aciertos).toBe(2.5)
    const { edad, escolaridad } = adulto.persona
    const suyo = calificar({ edad, escolaridad, naturales }) as ResultadoConBaremo
    expect(suyo.pendientes.map(({ id }) => id)).toEqual([ID_REDONDEO])
    expect(suyo.areas.PFA.estado).toBe('pendiente')
  })

  it('solo son simulacros los de personas inventadas, y el último va primero', () => {
    const joven = PROTOCOLOS[0]!
    const deEjemplo = intento('mateo', PERFECTOS.laberintos('mateo'))
    const delJoven = intento(joven.id, PERFECTOS.laberintos(joven.id))
    const vistos = simulacrosDe([...todo, deEjemplo, delJoven])
    expect(vistos.map(({ id }) => id)).toEqual([joven.id, adulto.id])
  })
})
