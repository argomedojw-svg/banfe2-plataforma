import { describe, expect, it } from 'vitest'
import { REGLAS, type IdRegla } from '../src/contenido/reglas'
import { MESAS } from '../src/practica/mesas'
import { paradasDe, repartir } from '../src/practica/repaso'

const TODAS = Object.keys(REGLAS) as IdRegla[]
const DE_LA_MESA = Object.values(MESAS).map(({ regla }) => regla)

describe('repaso de una regla', () => {
  it.each(TODAS.filter((regla) => !DE_LA_MESA.includes(regla)))(
    '%s: se puede volver a practicar',
    (regla) => {
      const paradas = paradasDe(regla)
      expect(paradas.length).toBeGreaterThan(0)
      expect(paradas.every(({ subprueba }) => subprueba === REGLAS[regla].subprueba)).toBe(true)
      expect(paradas.every(({ decisiones }) => decisiones.length > 0)).toBe(true)
    },
  )

  it('las coincidencias se repasan solo con cartas que coinciden en más de una cosa', () => {
    const paradas = paradasDe('cartas.coincidencias')
    expect(paradas.length).toBeGreaterThan(20)
    expect(new Set(paradas.map(({ caso }) => caso)).size).toBe(3)
  })

  it('reparte los momentos por toda la lista', () => {
    const lista = Array.from({ length: 30 }, (_, i) => i)
    expect(repartir(lista, 3)).toEqual([5, 15, 25])
    expect(repartir([1, 2], 5)).toEqual([1, 2])
  })
})

describe('preparar la mesa', () => {
  it.each(Object.entries(MESAS))('%s: hay qué poner, qué dejar fuera y un solo lugar', (_, mesa) => {
    expect(mesa.objetos.some(({ va }) => va)).toBe(true)
    expect(mesa.objetos.some(({ va }) => !va)).toBe(true)
    expect(mesa.lugar.opciones.filter(({ correcta }) => correcta)).toHaveLength(1)
    expect(new Set(mesa.objetos.map(({ nombre }) => nombre)).size).toBe(mesa.objetos.length)
  })
})
