import { describe, expect, it } from 'vitest'
import { SUBPRUEBAS } from '../src/contenido/subpruebas'
import type { IdSubprueba } from '../src/contenido/tipos'
import {
  calcular,
  clasesDeVerbos,
  limpiar,
  queSigueEnVisoespacial,
  type Cuenta,
} from '../src/detalle/calcular'
import {
  conCartas,
  leyoHasta,
  pulsarLetra,
  queSigueEnMetamemoria,
  queSigueEnOrdenamiento,
  sinGrupo,
  tiempoAlCortar,
} from '../src/detalle/cambios'
import {
  HOJAS_EN_BLANCO,
  leerDetalle,
  TORRE_EN_BLANCO,
  type Detalle,
  type FilaDeLaberintoAnotada,
  type GrupoAnotado,
  type Hojas,
} from '../src/detalle/hojas'
import {
  anotarHoja,
  correccionesDe,
  escribirNaturales,
  faltasDe,
  leerCorregidas,
  quitarHoja,
  saleDeLaHoja,
  SIN_DETALLE,
  type Registro,
} from '../src/detalle/registro'
import {
  calificarLaberintos,
  FIGURAS_MINIMAS,
  LISTA_DE_VARIABLES,
  LISTAS,
  ordenar,
  type Figura,
  type Natural,
  type Serie,
  type Variable,
} from '../src/motor'
import { CASOS_DE_CARTAS } from '../src/practica/cartas/casos'
import { elegidasPorDefecto, pieDe } from '../src/practica/cartas/guion'
import type { FilaDeResumen } from '../src/practica/codigos'
import type { Definicion } from '../src/practica/definicion'
import { FLUIDEZ } from '../src/practica/fluidez'
import { HANOI } from '../src/practica/hanoi'
import { JUEGO } from '../src/practica/juego'
import { CASOS_DE_LABERINTOS, filaDe } from '../src/practica/laberintos/casos'
import { METAMEMORIA } from '../src/practica/metamemoria'
import { ORDENAMIENTO } from '../src/practica/ordenamiento'
import { REFRANES_EN_PRACTICA } from '../src/practica/refranes'
import { RESTA } from '../src/practica/resta'
import type { HojaConTotales } from '../src/practica/reto'
import { SEMANTICAS } from '../src/practica/semanticas'
import { SENALAMIENTO } from '../src/practica/senalamiento'
import type { HojaDeSerie } from '../src/practica/series/hoja'
import type { HojaDeStroop } from '../src/practica/stroop/hoja'
import { STROOP_A } from '../src/practica/stroop-a'
import { STROOP_B } from '../src/practica/stroop-b'
import { SUMA } from '../src/practica/suma'
import type { DatosDelCaso } from '../src/practica/tipos'
import { VISOESPACIAL } from '../src/practica/visoespacial'

const naturalesDe = (cuenta: Cuenta): Partial<Record<Variable, Natural>> =>
  Object.fromEntries(
    Object.entries(cuenta).flatMap(([una, calculada]) =>
      'natural' in calculada ? [[una, calculada.natural]] : [],
    ),
  )

/** Lo que falta para tener una puntuación. */
const queFalta = (cuenta: Cuenta, variable: Variable) => {
  const calculada = cuenta[variable]!
  return 'falta' in calculada ? calculada.falta : null
}

/** Una hoja con lo que se indique y lo demás en blanco. */
const hojaDe = <K extends IdSubprueba>(id: K, cambios: Partial<Hojas[K]>): Hojas[K] => ({
  ...HOJAS_EN_BLANCO[id],
  ...cambios,
})

const calcularCon = <K extends IdSubprueba>(id: K, cambios: Partial<Hojas[K]>) =>
  calcular(id, hojaDe(id, cambios))

interface Ejemplo {
  nombre: string
  id: IdSubprueba
  hoja: Hojas[IdSubprueba]
  clave: Partial<Record<Variable, number>>
}

/** La hoja con la que termina cada caso de práctica, escrita como en el registro, y su clave. */
function ejemplosDe<K extends IdSubprueba, C extends DatosDelCaso, M, H extends HojaConTotales>(
  id: K,
  { casos, guion, resumen }: Definicion<C, M, H>,
  copiar: (hoja: H, caso: C) => Hojas[K],
): Ejemplo[] {
  return casos.map((caso) => {
    const { hoja } = guion(caso).at(-1)!.escena
    const claveDe = ({ variable, clave }: FilaDeResumen) => {
      const total = hoja.totales[clave]
      return total === null || total === undefined ? [] : [[variable, limpiar(total)]]
    }
    return {
      nombre: `${id}: ${caso.id}`,
      id,
      hoja: copiar(hoja, caso),
      clave: Object.fromEntries(resumen.flatMap(claveDe)),
    }
  })
}

const copiarSerie = (series: readonly Serie[]) => (hoja: HojaDeSerie) => ({
  anotadas: hoja.anotadas as object,
  tiempos: Object.fromEntries(
    series.flatMap((una) => {
      const tiempo = hoja.totales[`${una}-tiempo`]
      return tiempo ? [[una, tiempo]] : []
    }),
  ),
})

const copiarStroop = ({ marcas, leidas, totales }: HojaDeStroop) => ({
  marcas,
  leidas,
  tiempo: totales.tiempo ?? null,
})

const EJEMPLOS: Ejemplo[] = [
  ...CASOS_DE_LABERINTOS.map(({ id, recorridos }): Ejemplo => {
    const filas = recorridos.map((recorrido) => filaDe(recorrido))
    const { atravesar, sinSalida, tiempo } = calificarLaberintos(filas)!
    return {
      nombre: `laberintos: ${id}`,
      id: 'laberintos',
      hoja: {
        filas: Object.fromEntries(
          filas.map((fila, i): [number, FilaDeLaberintoAnotada] => [
            i + 1,
            { ...fila, suspendido: fila.segundos === null },
          ]),
        ),
      },
      clave: {
        laberintos_atravesar: atravesar,
        laberintos_sin_salida: sinSalida,
        laberintos_tiempo: limpiar(tiempo),
      },
    }
  }),
  ...ejemplosDe('senalamiento', SENALAMIENTO, ({ senaladas, totales }) => ({
    senaladas,
    tiempo: totales.tiempo ?? null,
  })),
  ...ejemplosDe('ordenamiento', ORDENAMIENTO, ({ ensayos }) => ({ ensayos })),
  ...ejemplosDe('resta', RESTA, copiarSerie(['resta40', 'resta100'])),
  ...ejemplosDe('suma', SUMA, copiarSerie(['suma'])),
  ...CASOS_DE_CARTAS.map((caso): Ejemplo => {
    const elegidas = elegidasPorDefecto(caso)
    const pie = pieDe(caso, elegidas)
    return {
      nombre: `cartas: ${caso.id}`,
      id: 'cartas',
      hoja: hojaDe('cartas', {
        anotadas: caso.jugadas.map(({ letras }) => letras),
        clases: elegidas,
        tiempo: caso.segundos,
      }),
      clave: {
        cartas_aciertos: pie.aciertos!,
        cartas_perseveraciones: pie.perseveraciones!,
        cartas_perseveraciones_diferidas: pie.diferidas!,
        cartas_mantenimiento: pie.mantenimiento!,
        cartas_tiempo: pie.tiempo!,
      },
    }
  }),
  ...ejemplosDe('semanticas', SEMANTICAS, ({ grupos }) => ({
    grupos: grupos.map((grupo): GrupoAnotado => {
      const validos = grupo.animales.filter((animal) => !grupo.tachados.includes(animal))
      const personal = grupo.tipo === null && validos.length >= FIGURAS_MINIMAS
      return { ...grupo, tipo: personal && grupo.repite === null ? 'ninguno' : grupo.tipo }
    }),
  })),
  ...ejemplosDe('stroop-a', STROOP_A, copiarStroop),
  ...ejemplosDe('fluidez', FLUIDEZ, ({ lineas }) => ({
    lineas: lineas.map(({ palabra, marca }) => ({ palabra, clase: marca ?? 'acierto' })),
  })),
  // Sin decir ningún castigo: tienen que salir todos de la secuencia.
  ...ejemplosDe('juego', JUEGO, ({ casillas }) => ({
    ...HOJAS_EN_BLANCO.juego,
    casillas: casillas.map(({ bloque }) => ({ bloque, castigo: null })),
  })),
  ...ejemplosDe('refranes', REFRANES_EN_PRACTICA, ({ elegidas, tachadas, totales }) => ({
    elegidas,
    tachadas,
    corte: elegidas.includes(null) ? 'logrado' : null,
    tiempo: totales.tiempo ?? null,
  })),
  ...ejemplosDe('hanoi', HANOI, ({ rayas, totales }) => ({
    tareas: Object.fromEntries(
      ([3, 4] as const)
        .filter((discos) => rayas[discos].movimientos > 0)
        .map((discos) => [
          discos,
          { ...rayas[discos], corte: null, tiempo: totales[`tiempo-${discos}`] ?? null },
        ]),
    ),
  })),
  ...ejemplosDe('metamemoria', METAMEMORIA, ({ predicciones, ensayos }) => ({
    predicciones: predicciones as Hojas['metamemoria']['predicciones'],
    ensayos,
  })),
  ...ejemplosDe('visoespacial', VISOESPACIAL, ({ ensayos }) => ({
    ensayos: ensayos as Record<string, readonly Figura[]>,
  })),
  ...ejemplosDe('stroop-b', STROOP_B, copiarStroop),
]

describe('las hojas de los 45 casos de práctica', () => {
  it('son tres por subprueba', () => {
    expect(EJEMPLOS).toHaveLength(45)
  })

  it.each(EJEMPLOS.map((uno) => [uno.nombre, uno] as const))('%s', (_, { id, hoja, clave }) => {
    expect(Object.keys(clave).length).toBeGreaterThan(0)
    // Las tareas que no le corresponden por edad se quedan sin calcular, no en cero.
    expect(naturalesDe(calcular<IdSubprueba>(id, hoja))).toEqual(clave)
  })

  it.each(EJEMPLOS.map((uno) => [uno.nombre, uno] as const))(
    '%s se lee igual que se guardó',
    (_, { id, hoja }) => {
      const detalle = { [id]: hoja } as Detalle
      expect(leerDetalle(JSON.parse(JSON.stringify(detalle)))).toEqual(detalle)
    },
  )
})

describe('una hoja en blanco', () => {
  it('da todas las puntuaciones de su subprueba, y ninguna tiene valor', () => {
    for (const { id, tareas } of SUBPRUEBAS) {
      const cuenta = calcular(id, HOJAS_EN_BLANCO[id])
      const suyas = tareas.flatMap(({ puntuaciones }) => puntuaciones.map(({ variable }) => variable))
      expect(Object.keys(cuenta).sort(), id).toEqual([...suyas].sort())
      expect(naturalesDe(cuenta), id).toEqual({})
    }
  })
})

describe('los ejemplos de la especificación', () => {
  it('1. Laberintos: los errores se suman y el tiempo se promedia entre los resueltos', () => {
    const fila = (atraviesa: number, segundos: number | null, suspendido = false) => ({
      toca: 4,
      atraviesa,
      sinSalida: 1,
      segundos,
      suspendido,
    })
    const filas = { 1: fila(1, 20), 2: fila(0, 31), 3: fila(2, 40), 4: fila(0, 52) }
    expect(queFalta(calcularCon('laberintos', { filas }), 'laberintos_tiempo')).toBe(
      'Falta el tiempo en el laberinto 5',
    )
    // El que no resolvió no cuenta: ni su tiempo ni sus errores.
    const cuenta = calcularCon('laberintos', { filas: { ...filas, 5: fila(9, 240, true) } })
    expect(naturalesDe(cuenta)).toEqual({
      laberintos_atravesar: 3,
      laberintos_sin_salida: 4,
      laberintos_tiempo: 35.75,
    })
  })

  it('1. Sin ninguno resuelto no se inventa la puntuación', () => {
    const suspendida = { toca: 0, atraviesa: 0, sinSalida: 0, segundos: null, suspendido: true }
    const filas = Object.fromEntries([1, 2, 3, 4, 5].map((n) => [n, suspendida]))
    const cuenta = calcularCon('laberintos', { filas })
    expect(naturalesDe(cuenta)).toEqual({})
    expect(queFalta(cuenta, 'laberintos_atravesar')).toMatch(/el manual no indica/)
  })

  it('2. Señalamiento: 16 señalamientos dan 13 aciertos y 2 perseveraciones', () => {
    const cuenta = calcularCon('senalamiento', {
      senaladas: [
        'ardilla', 'bicicleta', 'pez', 'plátano', 'hacha', 'mano', 'caballo', 'manzana',
        'estufa', 'jarra', 'chamarra', 'guitarra', 'cinturón', 'foco', 'estufa', 'manzana',
      ],
      tiempo: 95,
    })
    expect(naturalesDe(cuenta)).toEqual({
      senalamiento_aciertos: 13,
      senalamiento_perseveraciones: 2,
      senalamiento_tiempo: 95,
    })
  })

  it('3. Ordenamiento: el número de ensayo, y 0 solo después del quinto', () => {
    const bien = ['Árbol', 'Eco', 'Imán', 'Oso', 'Uva']
    const mal = ['Eco', 'Árbol']
    const cuatro = { '1-1': mal, '1-2': [], '1-3': mal, '1-4': mal }
    const con = (ensayos: Record<string, readonly string[]>) => calcularCon('ordenamiento', { ensayos })
    expect(con({ '1-1': mal, '1-2': bien }).ordenamiento_1).toEqual({ natural: 2 })
    expect(queFalta(con(cuatro), 'ordenamiento_1')).toBe('Todavía no la logra: falta el ensayo 5')
    expect(con({ ...cuatro, '1-5': mal }).ordenamiento_1).toEqual({ natural: 0 })
  })

  it('4. Resta: cada respuesta se compara con la anterior dada', () => {
    const resta100 = [93, 86, 79, 72, 65, 58, 51, 45, 37, 30, 23, 16, 9, 2]
    const cuenta = calcularCon('resta', { anotadas: { resta100 }, tiempos: { resta100: 88 } })
    expect(naturalesDe(cuenta)).toEqual({ resta100_aciertos: 12, resta100_tiempo: 88 })
  })

  it('10. Juego de cartas: 19 puntos y 56 % de riesgo con los conteos del manual', () => {
    const conteos = [[6, 1], [3, 1], [2, 1], [7, 2], [7, 3]] as const
    const casillas = conteos.flatMap(([cartas, castigos], i) =>
      Array.from({ length: cartas }, (_, j) => ({
        bloque: (i + 1) as 1 | 2 | 3 | 4 | 5,
        castigo: j < castigos,
      })),
    )
    expect(naturalesDe(calcularCon('juego', { casillas }))).toEqual({
      juego_puntuacion_total: 19,
      juego_riesgo_pct: 56,
    })
  })

  it('10. La carta dudosa vale 0 mientras no se diga otra cosa', () => {
    const casillas = Array.from({ length: 18 }, () => ({ bloque: 4 as const, castigo: null }))
    const puntos = (ultimaDelCuatro: 0 | 8) =>
      naturalesDe(calcularCon('juego', { casillas, ultimaDelCuatro })).juego_puntuacion_total
    expect(Number(puntos(0)) - Number(puntos(8))).toBe(8)
  })

  it('13. Metamemoria: positivos y negativos por separado, con los cinco ensayos', () => {
    const palabras = ['Pera', 'Tubo', 'Vaca', 'Bote', 'Goma', 'Lija', 'Mano', 'Arco', 'Carta']
    const ensayo = (recordadas: number) => palabras.slice(0, recordadas)
    const predicciones = { '1-1': 8, '1-2': 5, '1-3': 7, '1-4': 9 }
    const ensayos = { '1-1': ensayo(6), '1-2': ensayo(8), '1-3': ensayo(7), '1-4': ensayo(9) }
    const hoja = { predicciones, ensayos: { ...ensayos, '1-5': ensayo(9) } }
    expect(queFalta(calcularCon('metamemoria', hoja), 'metamemoria_pos')).toBe(
      'Falta la predicción del ensayo 5',
    )
    const completa = { ...hoja, predicciones: { ...predicciones, '1-5': 9 } }
    expect(naturalesDe(calcularCon('metamemoria', completa))).toEqual({
      metamemoria_pos: 2,
      metamemoria_neg: 3,
    })
  })
})

describe('lo que hay que decidir no se calcula solo', () => {
  it('cartas: varias clases a la vez, o qué criterio sigue tras la sexta', () => {
    // Tres aciertos, dos errores iguales: el segundo es perseveración y nada más.
    const anotadas = [['C'], ['C'], ['C'], ['F'], ['F'], ['N'], ['F']] as const
    const cuenta = calcularCon('cartas', { anotadas })
    expect(naturalesDe(cuenta)).toMatchObject({ cartas_aciertos: 3, cartas_mantenimiento: 1 })

    const seis = ['C', 'F', 'N', 'F', 'N', 'C'] as const
    const completas = seis.flatMap((criterio) => Array.from({ length: 10 }, () => [criterio]))
    expect(naturalesDe(calcularCon('cartas', { anotadas: completas })).cartas_aciertos).toBe(60)
    const conOtra = [...completas, ['F' as const]]
    expect(queFalta(calcularCon('cartas', { anotadas: conOtra }), 'cartas_aciertos')).toMatch(
      /qué criterio siguió/,
    )
    const sigueForma = calcularCon('cartas', { anotadas: conOtra, trasLaSexta: 'F' })
    expect(naturalesDe(sigueForma).cartas_aciertos).toBe(61)
  })

  it('hanoi y refranes: si se cortan, cuenta lo logrado o quedan sin dato', () => {
    const torre = (corte: 'por-decidir' | 'logrado' | 'sin-dato') =>
      calcularCon('hanoi', {
        tareas: { 4: { ...TORRE_EN_BLANCO, movimientos: 21, corte, tiempo: 240 } },
      })
    expect(queFalta(torre('por-decidir'), 'hanoi4_movimientos')).toMatch(/falta decidir/)
    // El tiempo que duró no depende de lo que se decida.
    expect(naturalesDe(torre('por-decidir'))).toEqual({ hanoi4_tiempo: 240 })
    expect(naturalesDe(torre('logrado'))).toEqual({ hanoi4_movimientos: 21, hanoi4_tiempo: 240 })
    expect(naturalesDe(torre('sin-dato'))).toEqual({
      hanoi4_movimientos: 'no-aplicada',
      hanoi4_tiempo: 'no-aplicada',
    })

    const elegidas = ['a', 'c', 'a', null, null] as const
    expect(queFalta(calcularCon('refranes', { elegidas }), 'refranes_aciertos')).toBe(
      'Falta la respuesta en los refranes 4 y 5',
    )
    const cortado = calcularCon('refranes', { elegidas, corte: 'logrado', tiempo: 300 })
    expect(naturalesDe(cortado)).toEqual({ refranes_aciertos: 2.5, refranes_tiempo: 300 })
  })

  it('fluidez: propone lo que se ve sin entender la palabra y pregunta lo demás', () => {
    const lineas = ['correr', 'Reír', 'bañarse', 'CORRER', 'me baño', 'mesa'].map((palabra) => ({
      palabra,
      clase: null,
    }))
    const hoja = { lineas }
    expect(clasesDeVerbos(hoja)).toEqual([
      'acierto', 'acierto', 'acierto', 'perseveración', null, null,
    ])
    expect(queFalta(calcular('fluidez', hoja), 'fluidez_aciertos')).toBe(
      'Falta decidir qué son 2 palabras',
    )
  })

  it('semánticas: pide el tipo de los grupos que cuentan', () => {
    const grupo = (animales: string[], cambios: Partial<GrupoAnotado> = {}): GrupoAnotado => ({
      criterio: '',
      animales,
      tachados: [],
      tipo: null,
      repite: null,
      ...cambios,
    })
    const grupos = [grupo(['pez', 'pulpo', 'camarón']), grupo(['gato']), grupo(['pez', 'león'])]
    expect(queFalta(calcularCon('semanticas', { grupos }), 'semantica_total_categorias')).toBe(
      'Falta el tipo en los grupos 1 y 3',
    )
    const decididos = [
      { ...grupos[0]!, tipo: 'abstracta' as const },
      { ...grupos[1]!, repite: 0 },
      { ...grupos[2]!, tipo: 'ninguno' as const },
    ]
    expect(naturalesDe(calcularCon('semanticas', { grupos: decididos }))).toEqual({
      semantica_abstractas: 1,
      semantica_total_categorias: 1,
      semantica_promedio_animales: 4,
      semantica_puntuacion_total: 3,
    })
  })

  it('stroop: lo que no llegó a leer no es acierto ni error', () => {
    // La tercera palabra está subrayada: ahí el error es de tipo Stroop.
    expect(queFalta(calcularCon('stroop-a', {}), 'stroopA_aciertos')).toMatch(/hasta qué palabra/)
    const cuenta = calcularCon('stroop-a', { marcas: { 0: 'error', 2: 'error' }, leidas: 50, tiempo: 300 })
    expect(naturalesDe(cuenta)).toEqual({
      stroopA_aciertos: 48,
      stroopA_errores_stroop: 1,
      stroopA_tiempo: 300,
    })
  })

  it('visoespacial: termina al fallar los dos ensayos de un nivel o al pasar el cuarto', () => {
    const uno = ['casa', 'pantalón', 'martillo', 'cinturón'] as const
    const sigue = (ensayos: Record<string, readonly Figura[]>) => queSigueEnVisoespacial({ ensayos })
    expect(sigue({})).toEqual({ nivel: 1, ensayo: 1 })
    expect(sigue({ '1-1': ['casa'] })).toEqual({ nivel: 1, ensayo: 2 })
    expect(sigue({ '1-1': ['casa'], '1-2': uno })).toEqual({ nivel: 2, ensayo: 1 })
    expect(sigue({ '1-1': ['casa'], '1-2': [] })).toBeNull()
  })
})

describe('promedios y porcentajes', () => {
  it.each([
    [100 / 3, 33.33],
    [2.5, 2.5],
    [0.1 + 0.2 + 2.2, 2.5],
    // Cortado a dos decimales sería un 0.5 exacto, y no lo es.
    [30.498, 30.498],
  ])('%f queda en %f', (valor, corto) => {
    expect(limpiar(valor)).toBe(corto)
  })
})

describe('la hoja y lo escrito a mano', () => {
  const EN_BLANCO: Registro = { naturales: {}, ...SIN_DETALLE }
  const suma = (hasta: number, tiempo: number | null = null): Hojas['suma'] => ({
    anotadas: { suma: Array.from({ length: hasta }, (_, i) => 6 + 5 * i) },
    tiempos: tiempo === null ? {} : { suma: tiempo },
  })

  it('las puntuaciones siguen a la hoja, también al deshacer', () => {
    const con = anotarHoja(EN_BLANCO, 'suma', suma(12, 40))
    expect(con.naturales).toEqual({ suma_aciertos: 12, suma_tiempo: 40 })
    expect(anotarHoja(con, 'suma', suma(11)).naturales).toEqual({ suma_aciertos: 11 })
    expect(anotarHoja(con, 'suma', HOJAS_EN_BLANCO.suma)).toEqual(EN_BLANCO)
  })

  it('no pisa lo que ya estaba escrito, aunque la cuenta pase por ese número', () => {
    const antes = { ...EN_BLANCO, naturales: { suma_aciertos: 12, juego_riesgo_pct: 40 } }
    const doce = anotarHoja(antes, 'suma', suma(12))
    expect(doce.naturales.suma_aciertos).toBe(12)
    expect(correccionesDe(doce)).toEqual([])
    const trece = anotarHoja(doce, 'suma', suma(13))
    expect(trece.naturales).toEqual({ suma_aciertos: 12, juego_riesgo_pct: 40 })
    expect(correccionesDe(trece)).toEqual([
      { variable: 'suma_aciertos', escrita: 12, hoja: { natural: 13 } },
    ])
  })

  it('lo corregido a mano queda anotado, y escribir lo mismo que la hoja lo deshace', () => {
    const con = anotarHoja(EN_BLANCO, 'suma', suma(12, 40))
    const corregido = escribirNaturales(con, { suma_aciertos: 14 })
    expect(corregido.corregidas).toEqual(['suma_aciertos'])
    expect(anotarHoja(corregido, 'suma', suma(13, 41)).naturales).toEqual({
      suma_aciertos: 14,
      suma_tiempo: 41,
    })
    expect(escribirNaturales(corregido, { suma_aciertos: 12 })).toEqual(con)

    const enBlanco = escribirNaturales(con, { suma_aciertos: null })
    expect(enBlanco.naturales).toEqual({ suma_tiempo: 40 })
    expect(correccionesDe(enBlanco)).toEqual([
      { variable: 'suma_aciertos', escrita: null, hoja: { natural: 12 } },
    ])
  })

  it('sin hoja no hay nada que corregir', () => {
    const escrito = escribirNaturales(EN_BLANCO, { suma_aciertos: 14, suma_tiempo: 'no-aplicada' })
    expect(escrito).toEqual({
      ...EN_BLANCO,
      naturales: { suma_aciertos: 14, suma_tiempo: 'no-aplicada' },
    })
  })

  it('el tiempo que solo se copia se escribe en su casilla y pasa a la hoja', () => {
    const empieza = anotarHoja(
      { ...EN_BLANCO, naturales: { suma_tiempo: 40, suma_aciertos: 9 } },
      'suma',
      suma(12),
    )
    expect(empieza.detalle.suma?.tiempos).toEqual({ suma: 40 })
    // El tiempo no es una corrección; los aciertos que ya estaban, sí.
    expect(empieza.corregidas).toEqual(['suma_aciertos'])

    const con = anotarHoja(EN_BLANCO, 'suma', suma(12))
    const medida = escribirNaturales(con, { suma_tiempo: 65 })
    expect(medida.detalle.suma?.tiempos).toEqual({ suma: 65 })
    expect(medida.naturales).toEqual({ suma_aciertos: 12, suma_tiempo: 65 })
    expect(medida.corregidas).toEqual([])
    expect(escribirNaturales(medida, { suma_tiempo: null })).toEqual(con)

    // «No aplicada» y 0 no caben en la hoja: ahí sí queda constancia.
    const sinAplicar = escribirNaturales(medida, { suma_tiempo: 'no-aplicada' })
    expect(sinAplicar.corregidas).toEqual(['suma_tiempo'])
    expect(escribirNaturales(sinAplicar, { suma_tiempo: 65 })).toEqual(medida)
    expect(escribirNaturales(con, { suma_tiempo: 0 }).corregidas).toEqual(['suma_tiempo'])
  })

  it('cada torre guarda su tiempo, y una sin dato no lo recupera al escribirlo', () => {
    const con = anotarHoja(EN_BLANCO, 'hanoi', {
      tareas: { 4: { ...TORRE_EN_BLANCO, movimientos: 21, corte: 'sin-dato', tiempo: 240 } },
    })
    const tres = escribirNaturales(con, { hanoi3_tiempo: 30 })
    expect(tres.detalle.hanoi?.tareas[3]).toEqual({ ...TORRE_EN_BLANCO, tiempo: 30 })
    expect(escribirNaturales(tres, { hanoi3_tiempo: null })).toEqual(con)
    const cuatro = escribirNaturales(con, { hanoi4_tiempo: 200 })
    expect(cuatro.naturales.hanoi4_tiempo).toBe(200)
    expect(cuatro.corregidas).toEqual(['hanoi4_tiempo'])
  })

  it('dice qué sale de la hoja y qué le falta, sin repetirlo ni reclamar lo escrito a mano', () => {
    const con = anotarHoja(EN_BLANCO, 'refranes', {
      ...HOJAS_EN_BLANCO.refranes,
      elegidas: ['a', null, 'b', 'a', 'a'],
    })
    const suyas = ['refranes_tiempo', 'refranes_aciertos'] as const
    expect(faltasDe(con, suyas)).toEqual(['Falta el tiempo', 'Falta la respuesta en el refrán 2'])
    expect(suyas.map((una) => saleDeLaHoja(con, una))).toEqual([false, true])
    const aMano = escribirNaturales(con, { refranes_aciertos: 3 })
    expect(faltasDe(aMano, suyas)).toEqual(['Falta el tiempo'])
    expect(saleDeLaHoja(aMano, 'refranes_aciertos')).toBe(false)
    expect(faltasDe(EN_BLANCO, suyas)).toEqual([])

    const cartas = anotarHoja(EN_BLANCO, 'cartas', HOJAS_EN_BLANCO.cartas)
    expect(cartas).toEqual(EN_BLANCO)
  })

  it('borrar la hoja se lleva lo que salía de ella y deja lo escrito a mano', () => {
    const con = anotarHoja(EN_BLANCO, 'suma', suma(12, 40))
    const corregido = escribirNaturales(con, { suma_aciertos: 14 })
    expect(quitarHoja(corregido, 'suma')).toEqual({
      ...EN_BLANCO,
      naturales: { suma_aciertos: 14 },
    })
    expect(quitarHoja(EN_BLANCO, 'suma')).toBe(EN_BLANCO)
  })
})

describe('cambios que mueven otras partes de la hoja', () => {
  it('cartas: una clase elegida se mantiene solo si su carta plantea la misma duda', () => {
    // Tres aciertos y dos F: la cuarta carta admite mantenimiento; la quinta, perseveración.
    const anotadas = [['C'], ['C'], ['C'], ['F'], ['F'], ['C']] as const
    const hoja = hojaDe('cartas', { anotadas, clases: { 4: 'error', 5: 'mantenimiento' } })
    const con = conCartas(hoja, [...anotadas, ['N']])
    expect(con.clases).toEqual(hoja.clases)
    // La cuarta pasa a ser acierto: ya no hay error que clasificar, y la quinta tampoco repite.
    const corregida = anotadas.map((una, i) => (i === 3 ? (['C', 'F'] as const) : una))
    expect(conCartas(hoja, corregida).clases).toEqual({})
    // Al quitar una carta, las que siguen cambian de número.
    expect(conCartas(hoja, anotadas.slice(1)).clases).toEqual({})
  })

  it('semánticas: al quitar un grupo, los que se juntaban con él vuelven a ir solos', () => {
    const grupo = (criterio: string, repite: number | null): GrupoAnotado => ({
      criterio, animales: [], tachados: [], tipo: null, repite,
    })
    const hoja = { grupos: [grupo('a', null), grupo('b', null), grupo('c', 0), grupo('d', 1)] }
    const repiten = (lugar: number) => sinGrupo(hoja, lugar).grupos.map((uno) => uno.repite)
    expect(repiten(0)).toEqual([null, null, 0])
    expect(repiten(1)).toEqual([null, 0, null])
    expect(repiten(3)).toEqual([null, null, 0])
  })

  it('stroop: lo marcado más allá de la última palabra leída desaparece', () => {
    const hoja = hojaDe('stroop-a', { marcas: { 3: 'error', 40: 'omitida', 41: 'error' } })
    expect(leyoHasta(hoja, 41)).toEqual({
      ...hoja, leidas: 41, marcas: { 3: 'error', 40: 'omitida' },
    })
  })

  it('refranes: se rodea, se tacha y se borra', () => {
    const vacia = HOJAS_EN_BLANCO.refranes
    const rodeada = pulsarLetra(vacia, 2, 'b')
    expect(rodeada.elegidas).toEqual([null, 'b', null, null, null])
    const tachada = pulsarLetra(rodeada, 2, 'b')
    expect(tachada).toEqual({ ...vacia, tachadas: [null, 'b', null, null, null] })
    const cambio = pulsarLetra(tachada, 2, 'c')
    expect(cambio.elegidas[1]).toBe('c')
    expect(cambio.tachadas[1]).toBe('b')
    expect(pulsarLetra(cambio, 2, 'b')).toEqual(pulsarLetra(vacia, 2, 'c'))
    expect(pulsarLetra(tachada, 2, 'b')).toEqual(vacia)
    // Rodear otra sin tachar corrige lo anotado, no lo que dijo.
    expect(pulsarLetra(rodeada, 2, 'a').tachadas[1]).toBeNull()
  })

  it('al cortar se apunta el tiempo límite, y se quita si no se había cortado', () => {
    expect(tiempoAlCortar('por-decidir', null, 300)).toBe(300)
    expect(tiempoAlCortar('por-decidir', 280, 300)).toBe(280)
    expect(tiempoAlCortar('logrado', 300, 300)).toBe(300)
    expect(tiempoAlCortar(null, 300, 300)).toBeNull()
    expect(tiempoAlCortar(null, 280, 300)).toBe(280)
  })

  it('dice qué ensayo toca', () => {
    const uno = ordenar(LISTAS[1])
    const sigue = (ensayos: Hojas['ordenamiento']['ensayos'], pedidas: (1 | 2 | 3)[] = [1, 2]) =>
      queSigueEnOrdenamiento({ ensayos }, pedidas)
    expect(sigue({})).toBe('1-1')
    expect(sigue({ '1-1': [] })).toBe('1-2')
    expect(sigue({ '1-1': [], '1-2': uno })).toBe('2-1')
    expect(sigue({ '1-5': [] })).toBe('2-1')
    expect(sigue({ '1-1': uno, '2-1': ordenar(LISTAS[2]) })).toBeNull()
    expect(sigue({ '1-1': uno, '2-1': ordenar(LISTAS[2]) }, [1, 2, 3])).toBe('3-1')

    const recuerda = (ensayos: Hojas['metamemoria']['ensayos']) =>
      queSigueEnMetamemoria({ predicciones: {}, ensayos })
    expect(recuerda({ '1-1': [], '1-3': [] })).toBe('1-2')
    expect(recuerda({ '1-1': [], '1-2': [], '1-3': [], '1-4': [], '1-5': [] })).toBeNull()
  })
})

describe('las hojas que llegan de un archivo', () => {
  it.each([
    ['una subprueba que no existe', { memoria: {} }, 'no existe la hoja «memoria»'],
    ['una figura que no está en la lámina', { senalamiento: { senaladas: ['perro'], tiempo: 3 } }, '«senalamiento»'],
    ['un tiempo de cero', { senalamiento: { senaladas: [], tiempo: 0 } }, '«senalamiento»'],
    ['un campo de menos', { suma: { anotadas: {} } }, '«suma»'],
    ['más cartas de las que tiene un bloque', {
      juego: {
        casillas: Array.from({ length: 19 }, () => ({ bloque: 1, castigo: null })),
        ultimaDelCuatro: 0,
        respuestas: [],
      },
    }, '«juego»'],
    ['un ensayo de más', { ordenamiento: { ensayos: { '1-6': [] } } }, '«ordenamiento»'],
    ['una letra que no está en el protocolo', { cartas: { ...HOJAS_EN_BLANCO.cartas, anotadas: [['X']] } }, '«cartas»'],
    ['nada que se parezca', 'texto', 'las hojas detalladas no se entienden'],
  ])('no acepta %s', (_, dato, motivo) => {
    expect(() => leerDetalle(dato)).toThrow(motivo)
  })

  it('descarta lo que no conoce y acepta que falten', () => {
    expect(leerDetalle(undefined)).toEqual({})
    const conSobras = { suma: { ...HOJAS_EN_BLANCO.suma, nombre: 'algo que no debería estar' } }
    expect(leerDetalle(conSobras)).toEqual({ suma: HOJAS_EN_BLANCO.suma })
  })

  it('solo admite corregir puntuaciones que existen', () => {
    expect(leerCorregidas(undefined)).toEqual([])
    expect(leerCorregidas(LISTA_DE_VARIABLES)).toEqual(LISTA_DE_VARIABLES)
    expect(() => leerCorregidas(['memoria'])).toThrow(/correcciones/)
  })
})
