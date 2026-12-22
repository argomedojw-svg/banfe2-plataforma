import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import adicionales from '../src/datos/erratas-adicionales.json'
import { DATOS, tablaA, tablaB, VARIABLES } from '../src/motor'
import { ERRATAS_A, ERRATAS_B, ERRATAS_PERFIL } from '../src/motor/erratas'
import type { Columna, IdGrupo } from '../src/motor/tipos'
import { EXTREMOS_DEL_JUEGO } from '../src/motor/validar'
import { esVariable, type Variable } from '../src/motor/variables'
import { grupo } from './ayudas/evaluaciones'

const HUELLA = 'c179ec9c57dac2c7b1334095a30e1c7253a9caef2964b57cc112cc22e11d1c74'

describe('los datos son los que entregaste', () => {
  it('banfe2_datos.json no ha cambiado ni un byte', () => {
    const bytes = readFileSync('src/datos/banfe2_datos.json')
    expect(createHash('sha256').update(bytes).digest('hex')).toBe(HUELLA)
  })

  it('trae 11 grupos, 25 erratas y 33 casos de prueba', () => {
    expect(DATOS.grupos).toHaveLength(11)
    expect(DATOS.erratas).toHaveLength(25)
    expect(DATOS.casos_prueba).toHaveLength(33)
  })

  it.each(DATOS.grupos.map((g) => [g.id, g] as const))(
    '%s: cada sumando tiene su fila en la tabla A y su columna en el perfil',
    (_, { sumandos, tablaA: filas, perfil }) => {
      const areas = Object.values(sumandos)
      const codificadas = areas.flatMap((area) => area.codificadas)
      const todas = [...codificadas, ...areas.flatMap((area) => area.naturales_directas)]
      expect(todas.every(esVariable)).toBe(true)
      expect(new Set(todas).size).toBe(todas.length)
      expect(Object.keys(filas).sort()).toEqual([...codificadas].sort())
      expect(Object.keys(perfil).sort()).toEqual([...todas].sort())
    },
  )

  it('las 45 puntuaciones del catálogo son las del grupo más completo', () => {
    const { OM, PFA, DL } = grupo('16-30_esc10-24').sumandos
    const todas = [OM, PFA, DL].flatMap((area) => [
      ...area.codificadas,
      ...area.naturales_directas,
    ])
    expect(Object.keys(VARIABLES).sort()).toEqual([...todas].sort())
  })
})

describe('las erratas', () => {
  it('cada una de las 25 tiene una lectura, y solo una', () => {
    const leidas = [...ERRATAS_A, ...ERRATAS_B, ...ERRATAS_PERFIL].map(({ errata }) => errata)
    for (const errata of DATOS.erratas) {
      expect(leidas.filter((leida) => leida === errata)).toHaveLength(1)
    }
    expect(leidas).toHaveLength(DATOS.erratas.length + adicionales.erratas.length)
  })

  it('nombran la misma tabla que usa el motor para ese grupo', () => {
    for (const { tabla, grupo: id, variable } of DATOS.erratas) {
      if (tabla.startsWith('A')) expect(tabla).toBe(tablaA(id))
      if (tabla.startsWith('B')) expect(tabla).toBe(tablaB(id, variable as Columna))
    }
    for (const { tabla, grupo: id } of adicionales.erratas) {
      expect(tabla).toBe(tablaA(id as IdGrupo))
    }
  })

  it('las que no traen propuesta tampoco la traen en su lectura', () => {
    for (const { errata, celda } of [...ERRATAS_A, ...ERRATAS_PERFIL]) {
      expect(celda === null, `${errata.tabla} ${errata.grupo} ${errata.variable}`).toBe(
        errata.propuesto === null,
      )
    }
  })
})

describe('los motivos de las erratas adicionales se cumplen en los datos', () => {
  const comparar = (id: IdGrupo, variable: Variable, codigo: number) =>
    DATOS.grupos
      .filter((g) => g.id !== id && g.tablaA[variable])
      .map((g) => g.tablaA[variable]?.[codigo - 1])

  it.each([
    ['12-13', 'fluidez_aciertos', 5, 10],
    ['66-80_esc10-24', 'visoespacial_perseveraciones', 1, 9],
    ['66-80_esc10-24', 'visoespacial_errores_orden', 1, 9],
  ] as const)('%s, %s: el código %i queda abierto en los otros %i grupos', (id, v, codigo, n) => {
    const celdas = comparar(id, v, codigo)
    expect(celdas).toHaveLength(n)
    expect(celdas.every((celda) => celda?.max === null)).toBe(true)
  })

  it.each([
    ['16-30_esc10-24', 'juego_riesgo_pct', 9],
    ['66-80_esc10-24', 'juego_riesgo_pct', 9],
    ['66-80_esc10-24', 'cartas_perseveraciones', 10],
  ] as const)('%s, %s: el código 5 empieza en 0 en %i de los otros diez', (id, v, n) => {
    const celdas = comparar(id, v, 5)
    expect(celdas).toHaveLength(10)
    expect(celdas.filter((celda) => celda?.min === 0)).toHaveLength(n)
  })
})

it('los extremos del juego de cartas salen de su secuencia de castigos', () => {
  // Para cada número de casillas usadas, la peor y la mejor puntuación posibles.
  let extremos = new Map([[0, { min: 0, max: 0 }]])
  for (const { puntos, castigo, secuencia } of DATOS.juego_cartas.bloques) {
    const siguientes = new Map<number, { min: number; max: number }>()
    for (const [casillas, { min, max }] of extremos) {
      let neto = 0
      for (let tomadas = 0; tomadas <= secuencia.length; tomadas += 1) {
        if (tomadas > 0) neto += puntos + (secuencia[tomadas - 1] ? castigo : 0)
        const usadas = casillas + tomadas
        if (usadas > 54) break
        const previo = siguientes.get(usadas)
        siguientes.set(usadas, {
          min: Math.min(previo?.min ?? Infinity, min + neto),
          max: Math.max(previo?.max ?? -Infinity, max + neto),
        })
      }
    }
    extremos = siguientes
  }
  const todos = [...extremos.values()]
  expect({
    min: Math.min(...todos.map(({ min }) => min)),
    max: Math.max(...todos.map(({ max }) => max)),
  }).toEqual(EXTREMOS_DEL_JUEGO)
})
