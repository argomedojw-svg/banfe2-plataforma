import { describe, expect, it } from 'vitest'
import {
  detener,
  empezar,
  enMarcha,
  estaAbierta,
  marcarTerminada,
  minutosDe,
  observar,
  pausar,
  poner,
  ponerACero,
  relojDe,
  SIN_APLICAR,
  transcurrido,
} from '../src/aplicar/aplicacion'
import {
  anotarTiempo,
  CRONOMETROS,
  cronometrosDe,
  enSegundos,
  SIN_LIMITE,
  tiempoAnotado,
} from '../src/aplicar/cronometros'
import { guionDe } from '../src/aplicar/guion'
import { CITAS } from '../src/contenido/citas'
import { CON_FICHA, FICHAS } from '../src/contenido/fichas'
import type { IdSubprueba } from '../src/contenido/tipos'
import { SIN_DETALLE, type Registro } from '../src/detalle/registro'
import { DATOS, variablesDelGrupo, type Variable } from '../src/motor'

const HORA = Date.parse('2026-12-24T15:00:00.000Z')
const seg = (n: number) => HORA + n * 1000

describe('cronómetro', () => {
  const marca = (de: Parameters<typeof relojDe>[0], cuando: number) =>
    transcurrido(relojDe(de, 'suma_tiempo'), cuando)

  it('resta horas: da igual cuánto tarde alguien en volver a mirarlo', () => {
    const corriendo = poner(SIN_APLICAR, 'suma_tiempo', seg(0))
    expect(marca(corriendo, seg(75))).toBe(75_000)
    expect(marca(detener(corriendo, 'suma_tiempo', seg(3600)), seg(9999))).toBe(3_600_000)
  })

  it('al continuar suma los tramos, sin el rato que estuvo detenido', () => {
    const detenido = detener(poner(SIN_APLICAR, 'suma_tiempo', seg(0)), 'suma_tiempo', seg(40))
    const otraVez = poner(detenido, 'suma_tiempo', seg(100))
    expect(marca(otraVez, seg(105))).toBe(45_000)
  })

  it('solo corre uno: el segundo no arranca hasta detener el primero', () => {
    const uno = poner(SIN_APLICAR, 'laberinto_1', seg(0))
    expect(poner(uno, 'laberinto_2', seg(5))).toBe(uno)
    const listo = poner(detener(uno, 'laberinto_1', seg(8)), 'laberinto_2', seg(9))
    expect(enMarcha(listo)).toBe('laberinto_2')
  })

  it('si alguien atrasa la hora del equipo, no marca menos de lo acumulado', () => {
    const corriendo = poner(SIN_APLICAR, 'suma_tiempo', seg(0))
    expect(marca(corriendo, seg(-500))).toBe(0)
  })

  it('a cero desaparece, y detener uno parado no cambia nada', () => {
    const detenido = detener(poner(SIN_APLICAR, 'suma_tiempo', seg(0)), 'suma_tiempo', seg(4))
    expect(ponerACero(detenido, 'suma_tiempo').relojes).toEqual({})
    expect(detener(detenido, 'suma_tiempo', seg(9))).toBe(detenido)
  })
})

describe('pausa y reanudación', () => {
  it('la pausa detiene el cronómetro que corría y no cuenta como aplicación', () => {
    const enCurso = poner(empezar(SIN_APLICAR, seg(0)), 'suma_tiempo', seg(60))
    const enPausa = pausar(enCurso, seg(90))
    expect(enMarcha(enPausa)).toBeNull()
    expect(relojDe(enPausa, 'suma_tiempo').acumulado).toBe(30_000)
    expect(estaAbierta(enPausa)).toBe(false)
    const otraVez = empezar(enPausa, seg(3600))
    expect(otraVez.sesiones).toHaveLength(2)
    expect(minutosDe(otraVez, seg(3630))).toBe(2)
  })

  it('empezar dos veces no abre otra sesión, y pausar sin haber empezado no hace nada', () => {
    const una = empezar(SIN_APLICAR, seg(0))
    expect(empezar(una, seg(5))).toBe(una)
    expect(pausar(SIN_APLICAR, seg(5))).toBe(SIN_APLICAR)
  })
})

it('lo observado y lo terminado se puede deshacer', () => {
  const con = marcarTerminada(observar(SIN_APLICAR, 'suma', 'Cuenta con los dedos'), 'suma', true)
  expect(con).toMatchObject({ observaciones: { suma: 'Cuenta con los dedos' }, terminadas: ['suma'] })
  expect(marcarTerminada(con, 'suma', true).terminadas).toEqual(['suma'])
  expect(marcarTerminada(observar(con, 'suma', ''), 'suma', false)).toEqual(SIN_APLICAR)
})

const limites = (id: IdSubprueba, edad: number) =>
  CRONOMETROS[id].map(({ limite }) => limite(edad))

describe('límite de tiempo', () => {
  it.each([
    ['laberintos', 7, 300],
    ['laberintos', 8, 240],
    ['hanoi', 7, 300],
    ['hanoi', 8, 240],
    ['cartas', 40, 600],
    ['fluidez', 40, 60],
    ['semanticas', 40, 300],
    ['juego', 40, 300],
    ['senalamiento', 40, 300],
    ['resta', 40, 300],
    ['suma', 40, 300],
    ['stroop-a', 40, 300],
    ['refranes', 40, 300],
    ['stroop-b', 40, 300],
  ] as const)('%s, con %i años: %i s', (id, edad, segundos) => {
    expect(limites(id, edad)[0]).toBe(segundos)
  })

  it('las que no se cronometran son las que el manual deja sin límite', () => {
    const sin = CON_FICHA.filter((id) => CRONOMETROS[id].length === 0)
    expect(sin).toEqual(Object.keys(SIN_LIMITE))
    for (const cita of Object.values(SIN_LIMITE)) expect(CITAS[cita].texto).toMatch(/^no hay/)
  })

  it('cada cronómetro tiene un nombre distinto: con él se guarda', () => {
    const ids = Object.values(CRONOMETROS).flatMap((los) => los.map(({ id }) => id))
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('en cada grupo están todos los tiempos que se piden, y solo esos', () => {
    for (const grupo of DATOS.grupos) {
      const pedidas = new Set(variablesDelGrupo(grupo).map(({ variable }) => variable))
      const escritas = CON_FICHA.flatMap((id) =>
        cronometrosDe(id, (variable) => pedidas.has(variable)),
      ).flatMap(({ destino }): Variable[] =>
        destino === null
          ? []
          : [destino.tipo === 'casilla' ? destino.variable : 'laberintos_tiempo'],
      )
      const tiempos = [...pedidas].filter((variable) => variable.endsWith('_tiempo'))
      expect(new Set(escritas), grupo.id).toEqual(new Set(tiempos))
    }
  })
})

describe('el tiempo pasa a su casilla', () => {
  const VACIO: Registro = { naturales: {}, ...SIN_DETALLE }
  const [suma] = CRONOMETROS.suma

  it('en segundos enteros, con el redondeo del manual', () => {
    expect([95_499, 95_501].map(enSegundos)).toEqual([95, 96])
    const con = anotarTiempo(VACIO, suma!, 96)
    expect(con.naturales).toEqual({ suma_tiempo: 96 })
    expect(tiempoAnotado(con, suma!)).toBe(96)
    expect(tiempoAnotado(VACIO, suma!)).toBeNull()
  })

  it('los laberintos van a su fila, y el promedio sale al tener los cinco', () => {
    const segundos = [20, 31, 40, 52, 60]
    const con = CRONOMETROS.laberintos.reduce(
      (registro, uno, i) => anotarTiempo(registro, uno, segundos[i]!),
      VACIO,
    )
    expect(CRONOMETROS.laberintos.map((uno) => tiempoAnotado(con, uno))).toEqual(segundos)
    expect(con.naturales.laberintos_tiempo).toBe(40.6)
  })

  it('el que solo marca el final no escribe nada', () => {
    expect(anotarTiempo(VACIO, CRONOMETROS.fluidez[0]!, 60)).toBe(VACIO)
  })
})

describe('guion de aplicación', () => {
  it('trae todas las consignas de las fichas y ningún dibujo', () => {
    for (const id of CON_FICHA) {
      const { mesa, consignas, durante, dudas } = guionDe(id)
      const enLaFicha = FICHAS[id].pantallas
        .flatMap(({ bloques, detalle }) => [...bloques, ...(detalle?.bloques ?? [])])
        .filter(({ tipo }) => tipo === 'consigna')
      expect(consignas, id).toEqual(enLaFicha)
      expect(consignas.length, id).toBeGreaterThan(0)
      expect(mesa.length, id).toBeGreaterThan(0)
      const tipos = [...mesa, ...consignas, ...durante, ...dudas].map(({ tipo }) => tipo)
      expect(tipos, id).not.toContain('figura')
    }
  })
})
