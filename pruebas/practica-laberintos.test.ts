import { createHash } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { CALLEJONES, LABERINTOS } from '../src/contenido/laminas/laberintos'
import { calificarLaberintos, type Variable } from '../src/motor'
import { codigoDe, grupoDe } from '../src/practica/codigos'
import {
  avanceEn,
  CASOS_DE_LABERINTOS,
  filaDe,
  limiteDe,
  type CasoDeLaberintos,
} from '../src/practica/laberintos/casos'
import { cortar, cruces, parteRecorrida, separacion } from '../src/practica/laberintos/geometria'

const caso = (id: string): CasoDeLaberintos => CASOS_DE_LABERINTOS.find((uno) => uno.id === id)!
const lejos = ([x1, y1]: readonly number[], [x2, y2]: readonly number[]) =>
  Math.hypot(x2! - x1!, y2! - y1!)

/** Menos que esto, y el grosor del trazo ya se apoya en la pared. */
const ROCE = 4

describe('los laberintos', () => {
  it('son los que se comprobaron contra las imágenes del protocolo', () => {
    const huella = createHash('sha256').update(JSON.stringify(LABERINTOS)).digest('hex')
    expect(huella).toMatchInlineSnapshot(`"92b82ca812fc8b027f92a4649ed89e2f95f38150b11fe889a8b9ed95af4e43fa"`)
  })
})

describe.each(CASOS_DE_LABERINTOS.map((uno) => [uno.id, uno] as const))(
  'el trazo de %s hace lo que dice el caso',
  (_, uno) => {
    it.each(uno.recorridos.map((recorrido) => [recorrido.laberinto, recorrido] as const))(
      'laberinto %i',
      (laberinto, recorrido) => {
        const { inicio, salida } = LABERINTOS[laberinto]
        const { puntos, momentos, segundos } = recorrido
        expect(lejos(puntos[0]!, inicio)).toBeLessThan(5)
        const llega = lejos(puntos.at(-1)!, salida) < 45
        expect(llega).toBe(segundos !== null)
        if (segundos !== null) expect(segundos).toBeLessThanOrEqual(limiteDe(uno))

        // Cruza paredes exactamente donde el caso lo dice.
        const declarados = momentos.filter(({ clase }) => clase === 'atraviesa')
        const medidos = cruces(puntos, laberinto)
        expect(medidos).toHaveLength(declarados.length)
        medidos.forEach((avance, i) => {
          expect(Math.abs(avance - declarados[i]!.avance)).toBeLessThan(6)
        })

        // Solo roza una pared donde el caso lo dice.
        for (let avance = 0; avance < recorrido.largo; avance += 4) {
          const cerca = separacion(cortar(puntos, avance).at(-1)!, laberinto)
          const previsto = momentos.some(
            ({ clase, avance: suyo }) =>
              (clase === 'toca' || clase === 'atraviesa') && Math.abs(suyo - avance) < 45,
          )
          if (!previsto) expect(cerca, `avance ${avance}`).toBeGreaterThan(ROCE)
        }
        for (const { clase, avance } of momentos) {
          if (clase !== 'toca') continue
          expect(separacion(cortar(puntos, avance).at(-1)!, laberinto)).toBeLessThan(ROCE)
        }

        // No entra en ningún otro camino sin salida de los medidos.
        for (const [id, { laberinto: suyo }] of Object.entries(CALLEJONES)) {
          if (suyo !== laberinto || momentos.some(({ callejon }) => callejon === id)) continue
          expect(parteRecorrida(puntos, id as keyof typeof CALLEJONES)).toBeLessThan(0.1)
        }

        // El reloj y el lápiz avanzan siempre hacia delante.
        const avances = Array.from({ length: 60 }, (_, i) =>
          avanceEn(recorrido, ((segundos ?? limiteDe(uno)) * i) / 59, limiteDe(uno)),
        )
        expect(avances).toEqual([...avances].sort((a, b) => a - b))
        expect(avances.at(-1)).toBeCloseTo(recorrido.largo)
      },
    )
  },
)

describe('claves de los casos', () => {
  const codigo = (uno: CasoDeLaberintos, variable: Variable, valor: number) =>
    codigoDe(grupoDe(uno.persona), variable, valor)

  it('Camila: cinco resueltos, sin errores', () => {
    const filas = caso('camila').recorridos.map((uno) => filaDe(uno))
    expect(calificarLaberintos(filas)).toEqual({
      resueltos: 5,
      atravesar: 0,
      sinSalida: 0,
      tiempo: 26.2,
    })
  })

  it('Mateo: el límite es de cinco minutos y el laberinto 4 sí cuenta', () => {
    const uno = caso('mateo')
    expect(limiteDe(uno)).toBe(300)
    const filas = uno.recorridos.map((recorrido) => filaDe(recorrido))
    expect(filas.map(({ toca }) => toca)).toEqual([0, 1, 0, 0, 0])
    expect(filas.map(({ atraviesa }) => atraviesa)).toEqual([1, 0, 0, 2, 1])
    expect(filas.map(({ sinSalida }) => sinSalida)).toEqual([0, 0, 1, 0, 1])
    expect(calificarLaberintos(filas)).toEqual({
      resueltos: 5,
      atravesar: 4,
      sinSalida: 2,
      tiempo: 104.8,
    })
    // Leer 1:12 como 112 cambia el código del tiempo.
    expect(codigo(uno, 'laberintos_tiempo', 105)).toBe(2)
    expect(codigo(uno, 'laberintos_tiempo', 113)).toBe(1)
  })

  it('Elvira: el laberinto suspendido no cuenta y el promedio termina en 0.5', () => {
    const uno = caso('elvira')
    expect(limiteDe(uno)).toBe(240)
    const filas = uno.recorridos.map((recorrido) => filaDe(recorrido))
    expect(filas[3]).toEqual({ toca: 0, atraviesa: 1, sinSalida: 2, segundos: null })
    expect(calificarLaberintos(filas)).toEqual({
      resueltos: 4,
      atravesar: 1,
      sinSalida: 1,
      tiempo: 61.5,
    })
    // Y ese medio segundo decide el código.
    expect(codigo(uno, 'laberintos_tiempo', 61)).toBe(4)
    expect(codigo(uno, 'laberintos_tiempo', 62)).toBe(3)
  })
})
