import { describe, expect, it } from 'vitest'
import { REGLAS, subpruebaDeRegla, type IdRegla } from '../src/contenido/reglas'
import { PRACTICAS } from '../src/practica'
import { CASOS_DE_CARTAS } from '../src/practica/cartas/casos'
import { elegidasPorDefecto, guionDeCartas } from '../src/practica/cartas/guion'
import { paradasDe, repartir } from '../src/practica/repaso'

const TODAS = Object.keys(REGLAS) as IdRegla[]
const DE_LA_MESA = Object.values(PRACTICAS).map(({ mesa }) => mesa.regla)

describe('repaso de una regla', () => {
  it.each(TODAS.filter((regla) => !DE_LA_MESA.includes(regla)))(
    '%s: se puede volver a practicar',
    (regla) => {
      const paradas = paradasDe(regla)
      expect(paradas.length).toBeGreaterThan(0)
      expect(paradas.every(({ subprueba }) => subprueba === subpruebaDeRegla(regla))).toBe(true)
      expect(paradas.every(({ decisiones }) => decisiones.length > 0)).toBe(true)
    },
  )

  it('las coincidencias se repasan solo con cartas que coinciden en más de una cosa', () => {
    const paradas = paradasDe('cartas.coincidencias')
    expect(paradas.length).toBeGreaterThan(20)
    expect(new Set(paradas.map(({ caso }) => caso)).size).toBe(3)
    for (const caso of CASOS_DE_CARTAS) {
      const pasos = guionDeCartas(caso, elegidasPorDefecto(caso))
      const suyas = paradas.filter((parada) => parada.caso === caso.id)
      for (const { paso, decisiones } of suyas) {
        const [decision] = decisiones.map((i) => pasos[paso]!.decisiones[i]!)
        if (decision?.tipo !== 'marcas') continue
        expect(caso.jugadas[decision.ensayo - 1]!.letras.length).toBeGreaterThan(1)
      }
    }
  })

  it('reparte los momentos por toda la lista', () => {
    const lista = Array.from({ length: 30 }, (_, i) => i)
    expect(repartir(lista, 3)).toEqual([5, 15, 25])
    expect(repartir([1, 2], 5)).toEqual([1, 2])
  })
})

describe('preparar la mesa', () => {
  it.each(Object.entries(PRACTICAS))('%s: hay qué poner, qué dejar fuera y un solo lugar', (_, { mesa }) => {
    expect(mesa.objetos.some(({ va }) => va)).toBe(true)
    expect(mesa.objetos.some(({ va }) => !va)).toBe(true)
    expect(mesa.lugar.opciones.filter(({ correcta }) => correcta)).toHaveLength(1)
    expect(new Set(mesa.objetos.map(({ nombre }) => nombre)).size).toBe(mesa.objetos.length)
  })
})
