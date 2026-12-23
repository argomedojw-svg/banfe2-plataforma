import { describe, expect, it } from 'vitest'
import { FICHAS } from '../src/contenido/fichas'
import {
  calificarCartas,
  CARTAS_BASE,
  coincidencias,
  contarCartas,
  TARJETAS,
  type Letra,
} from '../src/motor/subpruebas/cartas'
import { clasificarFluidez, contarFluidez } from '../src/motor/subpruebas/fluidez'
import {
  calificarHanoi,
  minimoDeHanoi,
  moverDiscos,
  POSTES,
  torreInicial,
  type DiscosDeHanoi,
  type MovimientoDeHanoi,
  type Poste,
  type Torres,
} from '../src/motor/subpruebas/hanoi'
import {
  BLOQUES,
  calificarJuego,
  CARTAS_POR_BLOQUE,
  contarJugadas,
  jugar,
  type BloqueDePuntos,
} from '../src/motor/subpruebas/juegoDeCartas'
import { calificarLaberintos, pasaDeLaMitad } from '../src/motor/subpruebas/laberintos'
import { calificarMetamemoria, calificarRecuerdo } from '../src/motor/subpruebas/metamemoria'
import { calificarRefranes, puntosDeRefran, REFRANES } from '../src/motor/subpruebas/refranes'
import { calificarSemanticas, LAMINA_3 } from '../src/motor/subpruebas/semanticas'
import { calificarSenalamiento, sonContiguas } from '../src/motor/subpruebas/senalamiento'
import { calificarSerie } from '../src/motor/subpruebas/series'
import { calificarLista, LISTAS, ordenar } from '../src/motor/subpruebas/ordenamiento'
import {
  calificarStroop,
  LAMINAS_STROOP,
  marcarStroop,
  MAXIMO_STROOP,
  palabrasStroop,
  respuestaStroop,
} from '../src/motor/subpruebas/stroop'
import { calificarVisoespacial } from '../src/motor/subpruebas/visoespacial'

describe('laberintos', () => {
  const fila = (atraviesa: number, sinSalida: number, segundos: number | null) => ({
    toca: 0,
    atraviesa,
    sinSalida,
    segundos,
  })

  it('suma cada tipo de error y promedia el tiempo', () => {
    const filas = [fila(1, 0, 20), fila(0, 2, 31), fila(0, 0, 40), fila(2, 1, 52), fila(0, 0, 60)]
    expect(calificarLaberintos(filas)).toEqual({
      resueltos: 5,
      atravesar: 3,
      sinSalida: 3,
      tiempo: 40.6,
    })
  })

  it('un laberinto sin resolver no cuenta para el tiempo ni para los errores', () => {
    const filas = [fila(1, 0, 20), fila(0, 1, 30), fila(4, 3, null)]
    expect(calificarLaberintos(filas)).toEqual({
      resueltos: 2,
      atravesar: 1,
      sinSalida: 1,
      tiempo: 25,
    })
  })

  it('sin ninguno resuelto no hay puntuación: cero errores sería la mejor', () => {
    expect(calificarLaberintos([fila(3, 2, null)])).toBeNull()
    expect(calificarLaberintos([])).toBeNull()
  })

  it('el camino sin salida cuenta solo al pasar de la mitad', () => {
    expect(pasaDeLaMitad(49, 100)).toBe(false)
    expect(pasaDeLaMitad(50, 100)).toBe(false)
    expect(pasaDeLaMitad(51, 100)).toBe(true)
  })
})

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

describe('clasificación de cartas', () => {
  /** Cada ensayo se escribe con sus letras: 'C', 'CF', 'O'. */
  const leer = (ensayos: string) =>
    calificarCartas(ensayos.split(' ').map((letras) => [...letras] as Letra[]))
  const clasesDe = (ensayos: string) =>
    leer(ensayos).map(({ clases }) => clases.map(({ clase }) => clase).join('+') || 'acierto')
  const diez = (letra: string) => Array(10).fill(letra).join(' ')

  it('las 64 tarjetas son todas las combinaciones, sin repetir', () => {
    expect(TARJETAS).toHaveLength(64)
    expect(new Set(TARJETAS.map((carta) => Object.values(carta).join())).size).toBe(64)
    expect(TARJETAS[0]).toEqual({ numero: 1, forma: 'cuadrado', color: 'azul' })
    expect(TARJETAS[63]).toEqual({ numero: 4, forma: 'octágono', color: 'azul' })
  })

  it('compara la tarjeta con la carta base', () => {
    const [cuadrado, octagonos, , trapecios] = CARTAS_BASE
    const unCuadradoAzul = TARJETAS[0]!
    expect(coincidencias(unCuadradoAzul, cuadrado)).toEqual(['F', 'N'])
    expect(coincidencias(unCuadradoAzul, trapecios)).toEqual(['C'])
    expect(coincidencias(unCuadradoAzul, octagonos)).toEqual(['O'])
  })

  it('ejemplo del manual: tres veces forma son un error y dos perseveraciones', () => {
    expect(clasesDe('F F F')).toEqual(['error', 'perseveracion', 'perseveracion'])
  })

  it('ejemplo del manual: forma, número, otro y forma acaban en diferida', () => {
    expect(clasesDe('F N O F')).toEqual(['error', 'error', 'error', 'diferida'])
    expect(leer('F N O F')[3]?.clases).toEqual([{ clase: 'diferida', desde: 1 }])
  })

  it('ejemplo del manual: abandonar color tras cuatro aciertos es de mantenimiento', () => {
    expect(clasesDe('C C C C F')).toEqual([...Array(4).fill('acierto'), 'mantenimiento'])
  })

  it('con dos aciertos seguidos todavía no hay error de mantenimiento', () => {
    expect(clasesDe('C C F').at(-1)).toBe('error')
    expect(clasesDe('C C C F').at(-1)).toBe('mantenimiento')
  })

  it('una coincidencia de más se subraya y el ensayo sigue siendo acierto', () => {
    expect(leer('CF')[0]).toMatchObject({ acierto: 1, subrayadas: ['F'], tachadas: [] })
  })

  it('dos criterios equivocados se tachan los dos y cuentan como un error', () => {
    const ensayos = leer('FN')
    expect(ensayos[0]).toMatchObject({ acierto: null, tachadas: ['F', 'N'] })
    expect(contarCartas(ensayos)).toMatchObject({ aciertos: 0, errores: 1 })
  })

  it('la diferida alcanza cuatro ensayos atrás, no cinco', () => {
    expect(clasesDe('F C O C F').at(-1)).toBe('diferida')
    expect(clasesDe('F C O C O F').at(-1)).toBe('error')
  })

  it('«otro» siempre es error, aunque se repita o siga a tres aciertos', () => {
    expect(clasesDe('O O')).toEqual(['error', 'error'])
    expect(clasesDe('C C C O').at(-1)).toBe('error')
  })

  it('cuando coinciden dos clases, espera a que se elija una', () => {
    const [mantenimientoYDiferida, perseveracionYDiferida] = [leer('F C C C F'), leer('N F FN')]
    expect(mantenimientoYDiferida.at(-1)?.clases).toEqual([
      { clase: 'diferida', desde: 1 },
      { clase: 'mantenimiento', desde: null },
    ])
    expect(perseveracionYDiferida.at(-1)?.clases).toEqual([
      { clase: 'perseveracion', desde: 2 },
      { clase: 'diferida', desde: 1 },
    ])
    expect(contarCartas(mantenimientoYDiferida).porDecidir).toEqual([5])
    expect(contarCartas(mantenimientoYDiferida, { 5: 'mantenimiento' })).toEqual({
      aciertos: 3,
      errores: 1,
      perseveraciones: 0,
      diferidas: 0,
      mantenimiento: 1,
      porDecidir: [],
    })
  })

  it('cambia de criterio al décimo acierto, aunque no sean seguidos', () => {
    const ensayos = leer(`C C C C C N C C C C C F`)
    expect(ensayos[10]).toMatchObject({ numero: 11, criterio: 'C', acierto: 10 })
    expect(ensayos[11]).toMatchObject({ numero: 12, criterio: 'F', abreSerie: true, acierto: 1 })
    expect(ensayos.filter(({ abreSerie }) => abreSerie)).toHaveLength(2)
  })

  it('el primer error tras el cambio no se propone como de mantenimiento', () => {
    const ensayo = leer(`${diez('C')} C`).at(-1)
    expect(ensayo).toMatchObject({ criterio: 'F', trasElCambio: true })
    expect(ensayo?.clases).toEqual([{ clase: 'error', desde: null }])
  })

  it('sigue el orden del manual y, tras la sexta serie, espera que alguien decida', () => {
    const series = ['C', 'F', 'N', 'F', 'N', 'C'].map(diez).join(' ')
    const ensayos = leer(`${series} C`)
    expect(ensayos.filter(({ abreSerie }) => abreSerie).map(({ criterio }) => criterio)).toEqual([
      'C', 'F', 'N', 'F', 'N', 'C', null,
    ])
    expect(contarCartas(ensayos)).toMatchObject({ aciertos: 60, porDecidir: [61] })
    const letras = ensayos.map((ensayo) => ensayo.letras)
    expect(calificarCartas(letras, 'C').at(-1)).toMatchObject({ criterio: 'C', acierto: 1 })
  })

  it('cada carta cuenta en una sola casilla', () => {
    const ensayos = leer('F F C C C N F O C CF FN F')
    const { porDecidir, ...cuentas } = contarCartas(ensayos)
    const suma = Object.values(cuentas).reduce((total, n) => total + n, 0)
    expect(suma + porDecidir.length).toBe(ensayos.length)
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

  const entero = (bloque: BloqueDePuntos) => Array.from({ length: CARTAS_POR_BLOQUE }, () => bloque)

  it('el castigo sale de la posición: la primera de cada bloque es un 0', () => {
    expect(jugar([1, 2, 3, 4, 5]).map(({ castigo }) => castigo)).toEqual([0, 0, 0, 0, 0])
    expect(jugar([5, 3, 5, 4, 5, 4])).toEqual([
      { bloque: 5, posicion: 1, castigo: 0 },
      { bloque: 3, posicion: 1, castigo: 0 },
      { bloque: 5, posicion: 2, castigo: 12 },
      { bloque: 4, posicion: 1, castigo: 0 },
      { bloque: 5, posicion: 3, castigo: 0 },
      { bloque: 4, posicion: 2, castigo: 8 },
    ])
  })

  it('a mayor valor, castigos mayores y más frecuentes, como dice el manual', () => {
    const castigos = BLOQUES.map((bloque) => contarJugadas(jugar(entero(bloque))).castigos)
    expect(castigos.map((uno, i) => uno[i])).toEqual([2, 4, 6, 8, 10])
  })

  it('agotar un bloque deja los puntos que dice la ficha', () => {
    const saldos = BLOQUES.map((bloque) => {
      const { cartas, castigos } = contarJugadas(jugar(entero(bloque)))
      return calificarJuego(cartas, castigos).puntuacionTotal
    })
    expect(saldos).toEqual([14, 24, 24, 8, -30])
    expect(JSON.stringify(FICHAS.juego)).toContain('+14, +24, +24, +8 y −30 puntos')
  })

  it('la última carta del bloque 4 es dudosa: vale 0 o quita 8', () => {
    expect(jugar(entero(4)).at(-1)!.castigo).toBe(0)
    expect(jugar(entero(4), { ultimaDelCuatro: 8 }).at(-1)!.castigo).toBe(8)
  })

  it('un bloque no tiene más de 18 cartas', () => {
    expect(() => jugar([...entero(5), 5])).toThrow(/Bloque 5/)
  })

  it('cuenta los puntos de la tabla que trae el manual como ejemplo', () => {
    const tabla: [BloqueDePuntos, boolean][] = [
      [1, false],
      [2, false],
      [5, false],
      [3, true],
      [4, false],
      [1, false],
      [1, false],
      [2, false],
      [3, true],
      [4, false],
      [4, true],
    ]
    expect(contarJugadas(tabla.map(([bloque, castigo]) => ({ bloque, castigo })))).toEqual({
      cartas: [3, 2, 2, 3, 1],
      castigos: [0, 0, 2, 1, 0],
    })
  })
})

describe('torre de Hanoi', () => {
  /** «AC AB»: el disco de arriba, de un poste a otro. */
  const leer = (texto: string): MovimientoDeHanoi[] =>
    texto.split(' ').map((uno) => ({ de: uno[0] as Poste, a: uno[1] as Poste, discos: 1 }))

  /** Los movimientos permitidos más cortos hasta el poste C, buscándolos todos. */
  function masCorta(discos: DiscosDeHanoi): number {
    const inicio = torreInicial(discos)
    const vistas = new Set([JSON.stringify(inicio)])
    let frente: Torres[] = [inicio]
    for (let pasos = 0; frente.length > 0; pasos++) {
      if (frente.some(({ C }) => C.length === discos)) return pasos
      frente = frente.flatMap((torres) =>
        POSTES.flatMap((de) => POSTES.map((a) => ({ de, a, discos: 1 })))
          .filter(({ de, a }) => de !== a && torres[de].length > 0)
          .map((movimiento) => moverDiscos(torres, movimiento))
          .filter(({ tipo2, quedan }) => {
            const clave = JSON.stringify(quedan)
            if (tipo2 || vistas.has(clave)) return false
            vistas.add(clave)
            return true
          })
          .map(({ quedan }) => quedan),
      )
    }
    return Infinity
  }

  it.each([
    [3, 7, 'AC AB CB AC BA BC AC'],
    [4, 15, 'AB AC BC AB CA CB AB AC BC BA CA BC AB AC BC'],
  ] as const)('con %i discos, el mínimo son %i movimientos y no menos', (discos, minimo, solucion) => {
    expect(minimoDeHanoi(discos)).toBe(minimo)
    expect(masCorta(discos)).toBe(minimo)
    expect(calificarHanoi(discos, leer(solucion))).toMatchObject({
      movimientos: minimo,
      tipo1: 0,
      tipo2: 0,
      completa: true,
    })
  })

  it('mover dos discos a la vez es un error de tipo 1, y un solo movimiento', () => {
    const { movimientos, tipo1, tipo2, hechos } = calificarHanoi(3, [{ de: 'A', a: 'C', discos: 2 }])
    expect({ movimientos, tipo1, tipo2 }).toEqual({ movimientos: 1, tipo1: 1, tipo2: 0 })
    expect(hechos[0]!.quedan).toMatchObject({ A: [3], C: [2, 1] })
  })

  it('poner uno grande sobre uno pequeño es un error de tipo 2', () => {
    const { tipo1, tipo2, completa } = calificarHanoi(3, leer('AC AC'))
    expect({ tipo1, tipo2, completa }).toEqual({ tipo1: 0, tipo2: 1, completa: false })
  })

  it('mover uno con otro en la mano se cuenta aparte: el manual no dice de qué tipo es', () => {
    const enLaMano = calificarHanoi(3, [
      { de: 'A', a: 'mano', discos: 1 },
      { de: 'A', a: 'B', discos: 1 },
      { de: 'mano', a: 'C', discos: 1 },
    ])
    expect(enLaMano).toMatchObject({ movimientos: 2, tipo1: 0, tipo2: 0, conOtroEnLaMano: 1 })
  })

  it('no se puede llevar lo que no hay', () => {
    expect(() => calificarHanoi(3, leer('BC'))).toThrow(/de B a C/)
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

  it('solo suman las palabras de la lista, una vez cada una', () => {
    const [primero, segundo, tercero] = calificarRecuerdo([
      ['Pera', 'Perro', 'Tubo'],
      ['Perro', 'Pera', 'Tubo', 'Vaca'],
      ['Vaca', 'Mano', 'Vaca'],
    ])
    expect(primero).toEqual({ tipos: ['de la lista', 'intrusión', 'de la lista'], recordadas: 2 })
    expect(segundo).toMatchObject({ recordadas: 3 })
    expect(segundo!.tipos[0]).toBe('perseveración')
    expect(tercero).toEqual({
      tipos: ['de la lista', 'de la lista', 'perseveración'],
      recordadas: 2,
    })
  })
})

describe('ordenamiento alfabético', () => {
  const [una, dos, tres] = [LISTAS[1], LISTAS[2], LISTAS[3]]

  it('ordena las tres listas como el número impreso del protocolo', () => {
    expect(ordenar(una)).toEqual(['Árbol', 'Eco', 'Imán', 'Oso', 'Uva'])
    expect(ordenar(dos)).toEqual(['Beso', 'Casa', 'Dedo', 'Faro', 'Goma', 'Joya'])
    expect(ordenar(tres)).toEqual(['Ajo', 'Bata', 'Carro', 'Dado', 'Edad', 'Feo', 'Gota'])
  })

  it('el ejemplo del manual: ensayo 4, dos errores de orden y una intrusión', () => {
    // En su tercer ensayo dos palabras llevan el mismo número: aquí van en el orden que deja
    // la cuenta impresa, dos errores en total.
    const ejemplo = calificarLista(tres, [
      ['Bata', 'Carro', 'Dedo', 'Gota'],
      ['Ajo', 'Carro', 'Bata', 'Dado'],
      ['Ajo', 'Bata', 'Carro', 'Dado', 'Feo', 'Edad'],
      ['Ajo', 'Bata', 'Carro', 'Dado', 'Edad', 'Feo', 'Gota'],
    ])
    expect(ejemplo).toMatchObject({
      ensayo: 4,
      erroresDeOrden: 2,
      perseveraciones: 0,
      intrusiones: 1,
    })
  })

  it('una palabra omitida no es un error de orden', () => {
    expect(calificarLista(una, [['Árbol', 'Imán', 'Uva']])).toMatchObject({
      ensayo: 0,
      erroresDeOrden: 0,
    })
  })

  it('la intrusión que vuelve en otro ensayo es perseveración, igual que repetir en el mismo', () => {
    const { ensayos, intrusiones, perseveraciones } = calificarLista(una, [
      ['Árbol', 'Isla', 'Oso'],
      ['Árbol', 'Isla', 'Oso', 'Oso'],
    ])
    expect(ensayos[0]!.palabras[1]!.tipo).toBe('intrusión')
    expect(ensayos[1]!.palabras.map(({ tipo }) => tipo)).toEqual([
      'de la lista', 'perseveración', 'de la lista', 'perseveración',
    ])
    expect([intrusiones, perseveraciones]).toEqual([1, 2])
  })

  it('una intrusión repetida en su primer ensayo cuenta una vez de cada', () => {
    const { ensayos } = calificarLista(una, [['Isla', 'Isla']])
    expect(ensayos[0]!.palabras.map(({ tipo }) => tipo)).toEqual(['intrusión', 'perseveración'])
  })

  it('sin lograrla en cinco ensayos, la puntuación es 0; el ensayo en blanco también corre', () => {
    const mal = ['Beso', 'Casa']
    expect(calificarLista(dos, [mal, mal, mal, mal, mal]).ensayo).toBe(0)
    expect(calificarLista(una, [[], ordenar(una)]).ensayo).toBe(2)
  })
})

describe('memoria de trabajo visoespacial', () => {
  it('clasifica cada figura una sola vez', () => {
    const { ensayos } = calificarVisoespacial([
      { nivel: 1, senaladas: ['casa', 'gato', 'gato', 'pantalón', 'casa'] },
    ])
    expect(ensayos[0]!.figuras.map(({ tipo }) => tipo)).toEqual([
      'en su lugar', 'sustitución', 'perseveración', 'orden', 'perseveración',
    ])
  })

  it('cambiar dos figuras de lugar son dos errores de orden', () => {
    expect(
      calificarVisoespacial([{ nivel: 1, senaladas: ['casa', 'martillo', 'pantalón', 'cinturón'] }]),
    ).toMatchObject({ erroresDeOrden: 2, sustituciones: 0, perseveraciones: 0, secuenciaMaxima: 0 })
  })

  it('la secuencia máxima es el nivel más alto sin fallos; los errores se suman', () => {
    expect(
      calificarVisoespacial([
        { nivel: 1, senaladas: ['casa', 'pantalón', 'cinturón', 'martillo'] },
        { nivel: 1, senaladas: ['casa', 'pantalón', 'martillo', 'cinturón'] },
        { nivel: 2, senaladas: ['mano', 'avión', 'mesa', 'casa', 'manzana'] },
        { nivel: 2, senaladas: ['mano', 'avión', 'mesa', 'calceta'] },
      ]),
    ).toMatchObject({ secuenciaMaxima: 1, erroresDeOrden: 2, sustituciones: 1, perseveraciones: 0 })
  })
})

describe('efecto Stroop', () => {
  /** Las tablas del protocolo, fila por fila: siete columnas arriba y siete abajo. */
  const CLAVE = {
    A: `rojo café azul café negro rosa café
        café azul café rojo rosa negro azul
        rojo rosa rojo verde verde café verde
        azul verde verde rosa café azul negro
        negro rojo rosa rosa azul rojo rosa
        negro rosa negro café negro verde rosa
        verde café azul negro verde azul rosa
        café negro café rosa negro café verde
        azul rosa negro café azul rojo azul
        verde café azul rojo rosa verde negro
        rosa verde rojo azul verde rosa verde
        café azul rosa verde negro negro rojo`,
    B: `rojo rosa azul café negro rosa rojo
        café azul café negro café verde café
        verde café rojo verde verde rojo verde
        azul verde verde rojo rojo azul negro
        negro negro rosa rosa azul negro rosa
        rosa rosa negro azul rosa café azul
        rojo verde rosa azul rosa verde rojo
        negro café café negro negro café verde
        azul rosa rojo rosa azul rojo azul
        café azul verde café negro azul rosa
        verde negro negro verde verde rosa negro
        rosa rojo azul rojo rojo negro café`,
  }

  it.each(['A', 'B'] as const)('la lámina de la forma %s da la clave del protocolo', (forma) => {
    const columnas = LAMINAS_STROOP[forma]
    const suya = [0, 7].flatMap((desde) =>
      [0, 1, 2, 3, 4, 5].flatMap((fila) =>
        columnas.slice(desde, desde + 7).map((columna) => respuestaStroop(columna[fila]!)),
      ),
    )
    expect(suya).toEqual(CLAVE[forma].trim().split(/\s+/))
    expect(palabrasStroop(forma)).toHaveLength(MAXIMO_STROOP)
  })

  it('en la forma A hay 31 palabras subrayadas y en la B, siete columnas enteras de color', () => {
    expect(palabrasStroop('A').filter(({ pideColor }) => pideColor)).toHaveLength(31)
    expect(LAMINAS_STROOP.B.map((columna) => columna.every(({ pideColor }) => pideColor))).toEqual(
      Array.from({ length: 14 }, (_, i) => i % 2 === 1),
    )
    expect(palabrasStroop('B').filter(({ pideColor }) => pideColor)).toHaveLength(42)
  })

  it('decir «ro-verde» es un error aunque después rectifique', () => {
    const subrayada = { palabra: 'rojo', tinta: 'verde', pideColor: true } as const
    expect(marcarStroop(subrayada, 'verde')).toBeNull()
    expect(marcarStroop(subrayada, 'ro-verde')).toBe('error')
    expect(marcarStroop(subrayada, 'rojo')).toBe('error')
    expect(marcarStroop({ ...subrayada, pideColor: false }, 'rojo')).toBeNull()
    expect(marcarStroop(subrayada, null)).toBe('omitida')
  })

  it('el tipo de error depende de si pedía el color, y lo que se saltó no es ni acierto ni error', () => {
    const palabras = palabrasStroop('A')
    const [subrayada, otra] = [true, false].map((pide) =>
      palabras.findIndex(({ pideColor }) => pideColor === pide),
    )
    expect(calificarStroop('A', {})).toEqual({
      aciertos: 84,
      erroresStroop: 0,
      erroresNoStroop: 0,
      omitidas: 0,
    })
    expect(calificarStroop('A', { [subrayada!]: 'error', [otra!]: 'error', 80: 'omitida' })).toEqual({
      aciertos: 81,
      erroresStroop: 1,
      erroresNoStroop: 1,
      omitidas: 1,
    })
  })

  it('leer entera una columna donde se pidió el color son seis errores Stroop', () => {
    const columna = Object.fromEntries(
      LAMINAS_STROOP.B[7]!.flatMap((palabra, i) => {
        const marca = marcarStroop(palabra, palabra.palabra)
        return marca ? [[7 * 6 + i, marca]] : []
      }),
    )
    expect(calificarStroop('B', columna)).toMatchObject({ aciertos: 78, erroresStroop: 6 })
  })
})

describe('clasificaciones semánticas', () => {
  const grupo = (
    tipo: 'concreta' | 'funcional' | 'abstracta' | null,
    animales: string,
    repite: number | null = null,
  ) => ({ tipo, animales: animales.split(' '), repite })

  it('la lámina 3 tiene 30 figuras, sin repetir', () => {
    expect(new Set(LAMINA_3.flat()).size).toBe(30)
  })

  it('el ejemplo del manual: «Animales grandes» dos veces es una concreta con seis animales', () => {
    const { categorias, porTipo, total, puntuacion } = calificarSemanticas([
      grupo('concreta', 'jirafa león caballo'),
      grupo('abstracta', 'pez pulpo'),
      grupo('funcional', 'león cocodrilo'),
      grupo('concreta', 'venado burro ballena', 0),
    ])
    expect(categorias[0]).toMatchObject({ tipo: 'concreta', grupos: [0, 3], cuenta: true })
    expect(porTipo.concreta).toEqual({ cuantas: 1, promedio: 6 })
    expect({ total, puntuacion }).toEqual({ total: 3, puntuacion: 1 + 3 + 2 })
  })

  it('concreta 1, funcional 2 y abstracta 3: con doce abstractas, el máximo es 36', () => {
    const doce = Array.from({ length: 12 }, () => grupo('abstracta', 'pez pulpo'))
    expect(calificarSemanticas(doce)).toMatchObject({ total: 12, puntuacion: 36 })
  })

  it('una categoría con una sola figura no cuenta, ni para el promedio', () => {
    const { total, promedio, puntuacion } = calificarSemanticas([
      grupo('concreta', 'venado'),
      grupo('funcional', 'pez pulpo camarón'),
    ])
    expect({ total, promedio, puntuacion }).toEqual({ total: 1, promedio: 3, puntuacion: 2 })
  })

  it('dos grupos de una figura con la misma categoría se juntan antes de descartar', () => {
    const grupos = [grupo('concreta', 'venado'), grupo('concreta', 'rinoceronte', 0)]
    expect(calificarSemanticas(grupos)).toMatchObject({ total: 1, promedio: 2 })
  })

  it('una figura dicha dos veces en la misma categoría cuenta una', () => {
    const grupos = [grupo('concreta', 'jirafa león'), grupo('concreta', 'león burro', 0)]
    expect(calificarSemanticas(grupos).promedio).toBe(3)
  })

  it('un grupo sin tipo no suma, y sin ninguno todo queda en cero', () => {
    const vacio = { cuantas: 0, promedio: 0 }
    expect(calificarSemanticas([grupo(null, 'gato búho venado')])).toMatchObject({
      porTipo: { concreta: vacio, funcional: vacio, abstracta: vacio },
      total: 0,
      promedio: 0,
      puntuacion: 0,
    })
  })

  it('una repetición mal señalada no cuelga la cuenta', () => {
    expect(calificarSemanticas([grupo('concreta', 'pez pulpo', 0)]).total).toBe(1)
    expect(calificarSemanticas([grupo('concreta', 'pez pulpo', 3)]).total).toBe(1)
  })
})

describe('fluidez verbal', () => {
  const leer = (texto: string) =>
    texto.split(', ').map((una) => {
      const [dicha, verbo] = una.split(' = ') as [string, string?]
      return { dicha, verbo: verbo === '-' ? null : (verbo ?? dicha) }
    })
  const palabras = leer(
    'saltar, hacer la tarea = hacer, comiendo = comer, pelota = -, me baño = bañar, saltar',
  )

  it('de 6 a 9 años valen los verbos con contexto y los conjugados', () => {
    const clases = clasificarFluidez(palabras, 7)
    expect(clases).toEqual([
      'acierto',
      'acierto',
      'acierto',
      'intrusión',
      'acierto',
      'perseveración',
    ])
    expect(contarFluidez(clases)).toEqual({ aciertos: 4, perseveraciones: 1, intrusiones: 1 })
  })

  it('desde los 10 años el manual no los clasifica, y la aplicación tampoco', () => {
    expect(clasificarFluidez(palabras, 10)).toEqual([
      'acierto',
      'sin regla',
      'sin regla',
      'intrusión',
      'sin regla',
      'perseveración',
    ])
  })

  it('cada vez que vuelve un verbo es una perseveración, aunque cambie de forma', () => {
    const dichas = leer('correr, corriendo = correr, cantar, correr')
    expect(contarFluidez(clasificarFluidez(dichas, 40))).toEqual({
      aciertos: 2,
      perseveraciones: 2,
      intrusiones: 0,
    })
  })
})

describe('selección de refranes', () => {
  it('las dos tablas del manual: correctas y cercanas', () => {
    const puntos = REFRANES.map((_, i) =>
      (['a', 'b', 'c'] as const).map((opcion) => puntosDeRefran(i + 1, opcion)),
    )
    expect(puntos).toEqual([
      [1, 0.5, 0],
      [0, 0, 1],
      [0.5, 1, 0],
      [1, 0.5, 0],
      [1, 1, 0.5],
    ])
  })

  it('el máximo es 5 y una cercana deja medio punto', () => {
    expect(calificarRefranes(['a', 'c', 'b', 'a', 'b'])).toBe(5)
    expect(calificarRefranes(['b', 'c', 'b', 'a', 'a'])).toBe(4.5)
    expect(calificarRefranes(['b', 'b', 'a', 'a', null])).toBe(2)
    expect(calificarRefranes([])).toBe(0)
  })
})
