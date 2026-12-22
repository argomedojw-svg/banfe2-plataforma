import { describe, expect, it } from 'vitest'
import { calificarJuego } from '../src/motor/subpruebas/juegoDeCartas'
import { calificarMetamemoria } from '../src/motor/subpruebas/metamemoria'
import { calificarSenalamiento, sonContiguas } from '../src/motor/subpruebas/senalamiento'
import { calificarSerie } from '../src/motor/subpruebas/series'

describe('señalamiento autodirigido', () => {
  // Ejemplo del manual, leído del dibujo: 16 señalamientos en el orden en que se hicieron.
  const ejemplo = calificarSenalamiento([
    'ardilla', 'bicicleta', 'pez', 'plátano', 'hacha', 'mano', 'caballo', 'manzana',
    'estufa', 'jarra', 'chamarra', 'guitarra', 'cinturón', 'foco', 'estufa', 'manzana',
  ])

  it('el ejemplo del manual da 13 aciertos, 2 perseveraciones y 11 omisiones', () => {
    expect(ejemplo).toMatchObject({ aciertos: 13, perseveraciones: 2, omisiones: 11 })
  })

  it('la figura 4 es contigua y no cuenta; la 14 también lo es y sí cuenta', () => {
    expect(ejemplo.senalamientos[3]).toMatchObject({ tipo: 'contigua', juntoALaAnterior: true })
    expect(ejemplo.senalamientos[13]).toMatchObject({ tipo: 'acierto', juntoALaAnterior: true })
  })

  it('la contigüidad incluye las diagonales, pero no salta de una fila a otra', () => {
    expect(sonContiguas('ardilla', 'avión')).toBe(true)
    expect(sonContiguas('ardilla', 'calceta')).toBe(true)
    expect(sonContiguas('ardilla', 'casa')).toBe(true)
    // Caballo cierra la primera fila y calceta abre la segunda.
    expect(sonContiguas('caballo', 'calceta')).toBe(false)
  })

  it('el señalamiento 12 contiguo no es acierto; el 13, sí', () => {
    // Once figuras separadas entre sí y, después, dos contiguas seguidas.
    const once = [
      'ardilla', 'bicicleta', 'caballo', 'hormiga', 'guitarra', 'pantalón',
      'chamarra', 'jarra', 'estufa', 'manzana', 'cepillo',
    ] as const
    const { senalamientos } = calificarSenalamiento([...once, 'casa', 'avión'])
    expect(senalamientos.slice(0, 11).every(({ tipo }) => tipo === 'acierto')).toBe(true)
    expect(senalamientos[11]).toMatchObject({ orden: 12, tipo: 'contigua' })
    expect(senalamientos[12]).toMatchObject({ orden: 13, tipo: 'acierto', juntoALaAnterior: true })
  })
})

describe('resta y suma consecutivas', () => {
  it('el ejemplo del manual da 12 aciertos y 2 errores', () => {
    const dichas = [93, 86, 79, 72, 65, 58, 51, 45, 37, 30, 23, 16, 9, 2]
    const { aciertos, errores, respuestas } = calificarSerie('resta100', dichas)
    expect({ aciertos, errores }).toEqual({ aciertos: 12, errores: 2 })
    expect(respuestas.filter(({ esAcierto }) => !esAcierto)).toEqual([
      { dicha: 45, esperada: 44, esAcierto: false },
      { dicha: 37, esperada: 38, esAcierto: false },
    ])
  })

  it.each([
    ['resta40', [37, 34, 31, 28, 25, 22, 19, 16, 13, 10, 7, 4, 1], 13],
    ['resta100', [93, 86, 79, 72, 65, 58, 51, 44, 37, 30, 23, 16, 9, 2], 14],
    ['suma', Array.from({ length: 20 }, (_, i) => 6 + 5 * i), 20],
  ] as const)('%s sin errores da el máximo', (serie, dichas, maximo) => {
    expect(calificarSerie(serie, dichas)).toMatchObject({ aciertos: maximo, errores: 0 })
  })

  it('en la suma se compara con la respuesta anterior', () => {
    expect(calificarSerie('suma', [6, 11, 17, 22, 27])).toMatchObject({ aciertos: 4, errores: 1 })
  })

  it('no registra el número de partida si la persona lo dice', () => {
    expect(calificarSerie('resta40', [40, 37, 34]).respuestas).toHaveLength(2)
    expect(calificarSerie('suma', [1, 6, 11])).toMatchObject({ aciertos: 2, errores: 0 })
  })
})

describe('juego de cartas', () => {
  it('el ejemplo del manual da 81 − 62 = 19 puntos y 56 % de riesgo', () => {
    expect(calificarJuego([6, 3, 2, 7, 7], [1, 1, 1, 2, 3])).toEqual({
      cartas: 25,
      puntosGanados: 81,
      puntosDeCastigo: 62,
      puntuacionTotal: 19,
      porcentajeDeRiesgo: 56,
    })
  })

  it('puede dar una puntuación negativa', () => {
    expect(calificarJuego([0, 0, 0, 0, 5], [0, 0, 0, 0, 3]).puntuacionTotal).toBe(-11)
  })

  it('no admite más castigos que cartas, ni un porcentaje sin cartas', () => {
    expect(() => calificarJuego([1, 0, 0, 0, 0], [2, 0, 0, 0, 0])).toThrow(/Bloque 1/)
    expect(calificarJuego([0, 0, 0, 0, 0], [0, 0, 0, 0, 0]).porcentajeDeRiesgo).toBeNull()
  })
})

describe('metamemoria', () => {
  it.each([
    [8, 6, { positivos: 2, negativos: 0 }],
    [5, 8, { positivos: 0, negativos: 3 }],
  ])('predice %i y recuerda %i', (prediccion, recordadas, esperado) => {
    expect(calificarMetamemoria([{ prediccion, recordadas }])).toMatchObject(esperado)
  })

  it('el ejemplo del manual, −1, −1, 1, 2 y 2, da 2 negativos y 5 positivos', () => {
    const ensayos = [-1, -1, 1, 2, 2].map((diferencia) => ({
      prediccion: 5 + diferencia,
      recordadas: 5,
    }))
    expect(calificarMetamemoria(ensayos)).toEqual({
      diferencias: [-1, -1, 1, 2, 2],
      positivos: 5,
      negativos: 2,
    })
  })
})
