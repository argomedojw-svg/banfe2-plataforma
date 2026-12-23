import { describe, expect, it } from 'vitest'
import { escribirLamina2 } from '../src/contenido/laminas/cartas'
import { CON_FICHA, FICHAS, pantallaDe, subpruebaDe } from '../src/contenido/fichas'
import { REGLAS, reglasDe, subpruebaDeRegla, type IdRegla } from '../src/contenido/reglas'
import { SILENCIOS } from '../src/contenido/silencios'
import { LECCIONES } from '../src/contenido/teoria'
import type { Bloque } from '../src/contenido/tipos'
import { DATOS } from '../src/motor'
import { PRACTICAS } from '../src/practica'
import { grupoDe } from '../src/practica/codigos'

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
    for (const regla of Object.keys(REGLAS) as IdRegla[]) {
      expect(CON_FICHA).toContain(subpruebaDeRegla(regla))
      expect(pantallaDe(subpruebaDeRegla(regla), REGLAS[regla].pantalla), regla).toBeDefined()
    }
    for (const id of CON_FICHA) expect(reglasDe(id).length, id).toBeGreaterThan(5)
  })

  it('cada hueco del manual se muestra en alguna lección, ficha o caso', () => {
    const deLecciones = LECCIONES.flatMap(({ leccion: { bloques, detalle } }) => [
      ...bloques,
      ...(detalle?.bloques ?? []),
    ])
    const paraLeer = [...deLecciones, ...CON_FICHA.flatMap(bloquesDe)].flatMap((bloque) =>
      bloque.tipo === 'silencio' ? [bloque.silencio] : [],
    )
    const enCasos = Object.values(PRACTICAS).flatMap(({ casos, guion }) =>
      casos
        .flatMap(({ id }) => guion(id))
        .flatMap(({ razones }) => razones)
        .flatMap((razon) => ('silencio' in razon ? [razon.silencio] : [])),
    )
    expect([...new Set([...paraLeer, ...enCasos])].sort()).toEqual(Object.keys(SILENCIOS).sort())
  })

  it('cada ejemplo resuelto es un caso que existe, y cada subprueba tiene tres', () => {
    for (const id of CON_FICHA) {
      const { casos } = PRACTICAS[id]
      expect(casos.map(({ dificultad }) => dificultad)).toEqual([
        'Sin complicaciones',
        'Errores típicos',
        'Decisión difícil',
      ])
      for (const bloque of bloquesDe(id)) {
        if (bloque.tipo === 'ejemplo') {
          expect(casos.map((caso) => caso.id)).toContain(bloque.caso)
        }
      }
    }
  })

  it('ninguna persona hace una subprueba que no corresponde a su grupo', () => {
    const nombres = new Set<string>()
    for (const id of CON_FICHA) {
      const variables = subpruebaDe(id).tareas.flatMap(({ puntuaciones }) =>
        puntuaciones.map(({ variable }) => variable),
      )
      for (const { persona } of PRACTICAS[id].casos) {
        const suyas = Object.values(grupoDe(persona).sumandos).flatMap((area) => [
          ...area.codificadas,
          ...area.naturales_directas,
        ])
        expect(suyas.some((variable) => variables.includes(variable)), persona.nombre).toBe(true)
        expect(nombres.has(persona.nombre), `${persona.nombre} se repite`).toBe(false)
        nombres.add(persona.nombre)
      }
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
