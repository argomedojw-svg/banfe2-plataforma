import { describe, expect, it } from 'vitest'
import { escribirLamina2 } from '../src/contenido/laminas/cartas'
import { CON_FICHA, FICHAS, pantallaDe, subpruebaDe } from '../src/contenido/fichas'
import { REGLAS, reglasDe } from '../src/contenido/reglas'
import { SILENCIOS } from '../src/contenido/silencios'
import type { Bloque } from '../src/contenido/tipos'
import { DATOS, VARIABLES, type Variable } from '../src/motor'
import { CASOS_DE_CARTAS } from '../src/practica/cartas/casos'
import { CASOS_DE_LABERINTOS } from '../src/practica/laberintos/casos'

const bloquesDe = (id: (typeof CON_FICHA)[number]): Bloque[] =>
  FICHAS[id].pantallas.flatMap(({ bloques, detalle }) => [...bloques, ...(detalle?.bloques ?? [])])

describe('fichas', () => {
  it.each(CON_FICHA)('%s trae lo que pide la especificación', (id) => {
    const tipos = bloquesDe(id).map(({ tipo }) => tipo)
    for (const tipo of ['consigna', 'analogia', 'areas', 'reglas', 'codigos', 'ejemplo'] as const) {
      expect(tipos).toContain(tipo)
    }
    const partes = FICHAS[id].pantallas.map(({ parte }) => parte)
    expect(new Set(partes)).toEqual(new Set(['teoria', 'consigna', 'calificacion']))
    const ids = FICHAS[id].pantallas.map((pantalla) => pantalla.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('nada de muros de texto: ningún bloque propio pasa de 330 caracteres', () => {
    for (const id of CON_FICHA) {
      for (const bloque of bloquesDe(id)) {
        if ('texto' in bloque) expect(bloque.texto.length, bloque.texto).toBeLessThan(330)
      }
    }
  })

  it('cada regla lleva a una pantalla que existe', () => {
    for (const { subprueba, pantalla } of Object.values(REGLAS)) {
      expect(pantallaDe(subprueba, pantalla), `${subprueba}/${pantalla}`).toBeDefined()
    }
    for (const id of CON_FICHA) expect(reglasDe(id).length).toBeGreaterThan(10)
  })

  it('cada hueco del manual se muestra en alguna ficha o en algún caso', () => {
    const mostrados = new Set(
      CON_FICHA.flatMap(bloquesDe).flatMap((bloque) =>
        bloque.tipo === 'silencio' ? [bloque.silencio as string] : [],
      ),
    )
    // Este solo aparece al suspender, en la práctica.
    mostrados.add('cartas.ultima')
    expect([...mostrados].sort()).toEqual(Object.keys(SILENCIOS).sort())
  })

  it('cada ejemplo resuelto es un caso que existe, y cada subprueba tiene tres', () => {
    const casos = { laberintos: CASOS_DE_LABERINTOS, cartas: CASOS_DE_CARTAS }
    for (const id of CON_FICHA) {
      expect(casos[id].map(({ dificultad }) => dificultad)).toEqual([
        'Sin complicaciones',
        'Errores típicos',
        'Decisión difícil',
      ])
      for (const bloque of bloquesDe(id)) {
        if (bloque.tipo === 'ejemplo') {
          expect(casos[id].map((caso) => caso.id as string)).toContain(bloque.caso)
        }
      }
    }
  })

  it('las dos subpruebas están en los once grupos, como dice la ficha', () => {
    for (const id of CON_FICHA) {
      const variables = subpruebaDe(id).tareas.flatMap(({ puntuaciones }) =>
        puntuaciones.map(({ variable }) => variable),
      )
      for (const { sumandos } of DATOS.grupos) {
        const suyas = Object.values(sumandos).flatMap((area) => [
          ...area.codificadas,
          ...area.naturales_directas,
        ])
        expect(suyas).toEqual(expect.arrayContaining(variables))
      }
      expect(variables.every((variable: Variable) => VARIABLES[variable])).toBe(true)
    }
  })

  it('los cinco límites que no encajan son los de la tabla A', () => {
    const texto = JSON.stringify(FICHAS.cartas)
    const tardios = DATOS.grupos.flatMap(({ tablaA }) => {
      const inicio = tablaA.cartas_tiempo?.[0]?.min ?? 0
      return inicio > 600 ? [inicio] : []
    })
    expect(tardios.sort()).toEqual([607, 688, 732, 760, 795])
    for (const inicio of tardios) expect(texto).toContain(`${inicio}`)
  })
})

describe('lámina 2', () => {
  it('el archivo sale del mismo dibujo que las cartas de la mesa', async () => {
    await expect(escribirLamina2()).toMatchFileSnapshot('../src/contenido/laminas/lamina-2.svg')
  })
})
