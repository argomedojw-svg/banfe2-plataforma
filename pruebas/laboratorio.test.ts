import { describe, expect, it } from 'vitest'
import type { Intento } from '../src/estudio'
import { protocolosDe, sumarMarcadores, type Marcador } from '../src/estudio/laboratorio'
import { DATOS, type Columna, type ResultadoConBaremo } from '../src/motor'
import { codigoDe } from '../src/practica/codigos'
import { buscarPersona, escribirId } from '../src/practica/personas'
import {
  buscarProtocolo,
  naturalesDe,
  resultadoDe,
  seCierra,
  type Protocolo,
} from '../src/practica/laboratorio/clave'
import {
  corregirProtocolo,
  hojasDe,
  leerTablaB,
  nivelDe,
  PASOS_DE_CALIFICAR,
  SIN_RESPONDER,
  type Alcance,
  type Respuestas,
} from '../src/practica/laboratorio/corregir'

/** La primera persona de cada grupo cuyo protocolo se cierra. */
const PROTOCOLOS = DATOS.grupos.map(({ id }) => {
  for (let numero = 1; ; numero += 1) {
    const protocolo = buscarProtocolo(escribirId(id, numero))!
    if (seCierra(protocolo)) return protocolo
  }
})

/** Todo bien contestado, con los números del motor. */
function perfectas(protocolo: Protocolo, cambio: Partial<Respuestas['naturales']> = {}): Respuestas {
  const { grupo } = protocolo
  const naturales = { ...naturalesDe(protocolo), ...cambio } as Record<string, number>
  const respuestas = { ...SIN_RESPONDER, grupo: grupo.id, naturales }
  const codigos: Record<string, number> = {}
  const sumas = { OM: 0, PFA: 0, DL: 0, TOTAL: 0 }
  for (const { variable, area, via } of hojasDe(protocolo, 'TODO').flatMap((una) => una.porContar)) {
    const natural = naturales[variable]!
    const aporta = via === 'directa' ? natural : codigoDe(grupo, variable, natural)!
    if (via === 'codigo') codigos[variable] = aporta
    sumas[area] += aporta
    sumas.TOTAL += aporta
  }
  const columnas = Object.entries(sumas) as [Columna, number][]
  const normalizadas = Object.fromEntries(
    columnas.map(([columna, suma]) => [columna, leerTablaB(grupo, columna, suma)[0]!]),
  )
  const niveles = Object.fromEntries(
    Object.entries(normalizadas).map(([columna, valor]) => [columna, nivelDe(valor)]),
  )
  return { ...respuestas, codigos, sumas, normalizadas, niveles }
}

const contar = (protocolo: Protocolo, alcance: Alcance, respuestas: Respuestas) => {
  const { pasos } = corregirProtocolo(protocolo, alcance, respuestas)
  return PASOS_DE_CALIFICAR.map((paso) => pasos[paso].hallazgos.length)
}

describe('la clave de un protocolo inventado', () => {
  it.each(PROTOCOLOS.map((uno) => [uno.id, uno] as const))('%s', (_, protocolo) => {
    const respuestas = perfectas(protocolo)
    const resultado = resultadoDe(protocolo, naturalesDe(protocolo)) as ResultadoConBaremo
    const { pasos, columnas } = corregirProtocolo(protocolo, 'TODO', respuestas)

    expect(PASOS_DE_CALIFICAR.flatMap((paso) => pasos[paso].hallazgos)).toEqual([])
    // Cada puntuación del grupo se pide una sola vez, y las sumas son las del motor.
    expect(pasos.conteo.bien).toBe(Object.keys(resultado.areas).flatMap(
      (area) => resultado.areas[area as 'OM'].sumandos,
    ).length)
    for (const { columna, tuyo, correcto } of columnas) {
      const suyo = columna === 'TOTAL' ? resultado.total : resultado.areas[columna]
      expect(correcto).toEqual({
        suma: suyo.natural,
        normalizada: suyo.normalizada?.tipo === 'exacta' ? suyo.normalizada.valor : null,
        nivel: suyo.niveles[0],
      })
      expect(tuyo).toEqual(correcto)
    }
  })

  it('en blanco, cada casilla se señala una vez y con su explicación', () => {
    for (const protocolo of PROTOCOLOS) {
      const { pasos, reglas } = corregirProtocolo(protocolo, 'TODO', SIN_RESPONDER)
      const hallazgos = PASOS_DE_CALIFICAR.flatMap((paso) => pasos[paso].hallazgos)
      const cuantas = hojasDe(protocolo, 'TODO').flatMap((una) => una.porContar)
      const codificadas = cuantas.filter(({ via }) => via === 'codigo')
      expect(hallazgos).toHaveLength(1 + cuantas.length + codificadas.length + 4 + 4 + 4)
      expect(Object.values(reglas).every(({ bien }) => bien === 0)).toBe(true)
      for (const { donde, tuyo, correcto, porque } of hallazgos) {
        expect(donde.length * tuyo.length * correcto.length * porque.length).toBeGreaterThan(0)
        expect(`${donde} ${tuyo} ${correcto} ${porque}`).not.toMatch(/undefined|null|NaN/)
      }
    }
  })
})

describe('en qué paso está el error', () => {
  const adulto = PROTOCOLOS.find(({ grupo }) => grupo.id === '31-55_esc10-24')!
  const bien = perfectas(adulto)
  const con = (cambio: Partial<Respuestas>) => contar(adulto, 'TODO', { ...bien, ...cambio })

  it('un conteo equivocado se cobra una vez, aunque arrastre lo demás', () => {
    const suyo = { stroopA_aciertos: naturalesDe(adulto).stroopA_aciertos as number }
    const respuestas = perfectas(adulto, { stroopA_aciertos: suyo.stroopA_aciertos - 1 })
    expect(contar(adulto, 'TODO', respuestas)).toEqual([1, 0, 0, 0, 0])
    const { pasos } = corregirProtocolo(adulto, 'TODO', respuestas)
    expect(pasos.conteo.hallazgos[0]).toMatchObject({
      tuyo: `${suyo.stroopA_aciertos - 1}`,
      correcto: `${suyo.stroopA_aciertos}`,
      arrastra: 'Se suma tal cual: el área queda con 1 punto de menos.',
    })
  })

  it('un código mal leído no se cobra otra vez en la suma', () => {
    const codigos = { ...bien.codigos, laberintos_tiempo: bien.codigos.laberintos_tiempo === 1 ? 2 : 1 }
    const cambio = codigos.laberintos_tiempo - bien.codigos.laberintos_tiempo!
    const sumas = { ...bien.sumas, DL: bien.sumas.DL! + cambio, TOTAL: bien.sumas.TOTAL! + cambio }
    const normalizadas = {
      ...bien.normalizadas,
      DL: leerTablaB(adulto.grupo, 'DL', sumas.DL)[0]!,
      TOTAL: leerTablaB(adulto.grupo, 'TOTAL', sumas.TOTAL)[0]!,
    }
    const niveles = {
      ...bien.niveles,
      DL: nivelDe(normalizadas.DL),
      TOTAL: nivelDe(normalizadas.TOTAL),
    }
    expect(con({ codigos, sumas, normalizadas, niveles })).toEqual([0, 1, 0, 0, 0])
  })

  it('reconoce las sumas equivocadas más comunes', () => {
    const explicar = (sumas: Respuestas['sumas']) =>
      corregirProtocolo(adulto, 'TODO', { ...bien, sumas: { ...bien.sumas, ...sumas } }).pasos.suma
        .hallazgos[0]!.porque
    const { stroopA_aciertos: a, stroopB_aciertos: b } = bien.naturales
    expect(explicar({ OM: bien.sumas.OM! - a! - b! })).toMatch(/^Sumaste solo los códigos/)
    expect(explicar({ OM: bien.sumas.OM! - a! })).toMatch(/^Te falta «Stroop forma "A"\. Aciertos»/)
    const deNormalizadas = (['OM', 'PFA', 'DL'] as const).reduce(
      (suma, area) => suma + bien.normalizadas[area]!,
      0,
    )
    expect(explicar({ TOTAL: deNormalizadas })).toMatch(/^Sumaste las normalizadas/)
  })

  it('reconoce de dónde salió una normalizada equivocada', () => {
    const explicar = (normalizadas: Respuestas['normalizadas']) => {
      const suyas = { ...bien.normalizadas, ...normalizadas }
      const niveles = Object.fromEntries(
        Object.entries(suyas).map(([columna, valor]) => [columna, nivelDe(valor)]),
      )
      const respuestas = { ...bien, normalizadas: suyas, niveles }
      expect(contar(adulto, 'TODO', respuestas)).toEqual([0, 0, 0, 1, 0])
      return corregirProtocolo(adulto, 'TODO', respuestas).pasos.tabla.hallazgos[0]!.porque
    }
    const { OM, PFA, DL } = bien.normalizadas
    expect(explicar({ TOTAL: Math.round((OM! + PFA! + DL!) / 3) })).toMatch(/^Promediaste/)
    const vecina = leerTablaB(adulto.grupo, 'OM', bien.sumas.OM! + 1)[0]!
    expect(explicar({ OM: vecina })).toContain(`${vecina} es el de la fila ${bien.sumas.OM! + 1}.`)
  })

  it('clasificar y elegir las tablas son pasos aparte', () => {
    const otro = bien.niveles.PFA === 'Normal' ? 'Normal alto' : 'Normal'
    expect(con({ niveles: { ...bien.niveles, PFA: otro } })).toEqual([0, 0, 0, 0, 1])
    expect(con({ grupo: '56-65_esc10-24' })).toEqual([0, 0, 0, 1, 0])
  })

  it('un área suelta solo pide lo suyo', () => {
    expect(contar(adulto, 'PFA', bien)).toEqual([0, 0, 0, 0, 0])
    expect(corregirProtocolo(adulto, 'PFA', bien).pasos.conteo.bien).toBe(5)
    expect(corregirProtocolo(adulto, 'PFA', bien).columnas).toHaveLength(1)
  })
})

/**
 * De una persona se guarda solo el número. Si un generador cambia, un protocolo a medias tendría
 * otras respuestas: al cambiarlo a propósito, hay que actualizar estas filas.
 */
it.each([
  ['6-7.1', 'Benjamín', '2 1 57 179 5 22 51 1 1 0 526 7 3 11 2 10 7 38 11 110 0 9 2'],
  [
    '31-55_esc10-24.1',
    'Vicente',
    '2 0 80 165 7 20 3 4 5 9 93 11 229 17 77 48 5 4 0 563 5 7 3 17 83 95 1 4 4 24 35 2 97 13 174 31 221 3 0 0 0 4 84 92 0',
  ],
  [
    '66-80_esc10-24.1',
    'Graciela',
    '0 0 42 64 4 24 3 1 4 13 31 14 108 19 56 51 2 6 0 263 5 5 5 15 78 141 5 0 24 25 41 5 67 9 39 15 105 0 0 4 0 0 80 113 3',
  ],
])('la persona %s sigue siendo la misma', (id, nombre, naturales) => {
  const protocolo = buscarProtocolo(id)!
  expect(protocolo.persona.nombre).toBe(nombre)
  expect(Object.values(naturalesDe(protocolo)).join(' ')).toBe(naturales)
})

it('el marcador suma los protocolos corregidos; los que no se empezaron no se listan', () => {
  const uno = (dia: number, grupo: boolean, conteo?: [number, number]): Intento => ({
    id: `uno-${dia}`,
    subprueba: null,
    caso: '6-7.1',
    nivel: 'laboratorio',
    fecha: `2026-12-0${dia}T10:00:00.000Z`,
    terminado: conteo !== undefined,
    reglas: {},
    laboratorio: {
      alcance: 'OM',
      respuestas: grupo ? { ...SIN_RESPONDER, grupo: '6-7' } : SIN_RESPONDER,
      ...(conteo && {
        marcador: Object.fromEntries(
          PASOS_DE_CALIFICAR.map((paso) => [
            paso,
            paso === 'conteo' ? { bien: conteo[0], mal: conteo[1] } : { bien: 1, mal: 0 },
          ]),
        ) as unknown as Marcador,
      }),
    },
  })
  const intentos = [uno(1, true, [4, 1]), uno(2, false), uno(3, true), uno(4, true, [2, 3])]
  expect(protocolosDe(intentos).map(({ id }) => id)).toEqual(['uno-4', 'uno-3', 'uno-1'])
  expect(sumarMarcadores(intentos)).toMatchObject({
    conteo: { bien: 6, mal: 4 },
    tabla: { bien: 2, mal: 0 },
  })
  expect(sumarMarcadores([uno(3, true)])).toBeNull()
})

it('las personas de un grupo no se parecen todas', () => {
  const niveles = Array.from({ length: 24 }, (_, i) => {
    const id = escribirId('31-55_esc4-9', i + 1)
    const { persona } = buscarPersona(id)!
    const { edad, escolaridad } = persona
    expect(edad).toBeGreaterThanOrEqual(31)
    expect(edad).toBeLessThanOrEqual(55)
    expect(escolaridad).toBeGreaterThanOrEqual(4)
    expect(escolaridad).toBeLessThanOrEqual(9)
    const protocolo = buscarProtocolo(id)!
    const resultado = resultadoDe(protocolo, naturalesDe(protocolo)) as ResultadoConBaremo
    return resultado.total.niveles[0]
  })
  expect(new Set(niveles).size).toBeGreaterThanOrEqual(3)
})
