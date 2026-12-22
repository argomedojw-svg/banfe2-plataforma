import { describe, expect, it } from 'vitest'
import { DATOS, type Variable } from '../src/motor'
import { codificar } from '../src/motor/codificar'
import type { Eleccion } from '../src/motor/decisiones'
import { normalizar } from '../src/motor/normalizar'
import { ubicarEnPerfil } from '../src/motor/perfil'
import type { Columna, IdGrupo } from '../src/motor/tipos'
import { casoDelManual, conBaremo, evaluacionQueSuma, grupo } from './ayudas/evaluaciones'

// Las expectativas están escritas a mano a partir de banfe2_datos.json. No se calculan con
// el motor: si lo hicieran, un error de lectura pasaría inadvertido.

/** Tabla A: valor, códigos impresos y códigos propuestos. */
type ValorA = [valor: number, impresos: number[], propuestos: number[]]
type ErrataDeA = {
  tabla: string
  grupo: IdGrupo
  variable: Variable
  tocados: ValorA[]
  /** Valores vecinos que no toca, con su código. */
  vecinos: [valor: number, codigo: number][]
}

const TABLA_A: ErrataDeA[] = [
  {
    tabla: 'A-4',
    grupo: '12-13',
    variable: 'juego_puntuacion_total',
    tocados: [
      [29, [], [4]],
      [30, [], [4]],
    ],
    vecinos: [
      [28, 4],
      [31, 5],
    ],
  },
  {
    tabla: 'A-7',
    grupo: '16-30_esc10-24',
    variable: 'resta40_tiempo',
    tocados: [
      [74, [], []],
      [78, [], []],
    ],
    vecinos: [
      [73, 3],
      [79, 2],
    ],
  },
  {
    tabla: 'A-7',
    grupo: '16-30_esc10-24',
    variable: 'cartas_tiempo',
    tocados: [
      [547, [], []],
      [576, [], []],
    ],
    vecinos: [
      [546, 2],
      [577, 1],
    ],
  },
  {
    tabla: 'A-9',
    grupo: '56-65_esc10-24',
    variable: 'cartas_tiempo',
    tocados: [
      [310, [4, 5], [4]],
      [331, [4, 5], [4]],
      [332, [3, 5], [3]],
      [367, [3, 5], [3]],
    ],
    vecinos: [
      [309, 5],
      [368, 3],
    ],
  },
  {
    tabla: 'A-9',
    grupo: '56-65_esc10-24',
    variable: 'juego_puntuacion_total',
    tocados: [
      [0, [1, 2], [1]],
      [2, [1, 2], [1]],
    ],
    vecinos: [
      [3, 2],
      [16, 2],
    ],
  },
]

/** Valores sin código que no estaban en las erratas del JSON. */
const ADICIONALES: ErrataDeA[] = [
  {
    tabla: 'A-4',
    grupo: '12-13',
    variable: 'fluidez_aciertos',
    tocados: [
      [20, [], [5]],
      [35, [], [5]],
    ],
    vecinos: [
      [18, 4],
      [19, 5],
    ],
  },
  {
    tabla: 'A-7',
    grupo: '16-30_esc10-24',
    variable: 'juego_riesgo_pct',
    tocados: [[0, [], [5]]],
    vecinos: [[1, 5]],
  },
  {
    tabla: 'A-9',
    grupo: '66-80_esc10-24',
    variable: 'juego_riesgo_pct',
    tocados: [[0, [], [5]]],
    vecinos: [[1, 5]],
  },
  {
    tabla: 'A-9',
    grupo: '66-80_esc10-24',
    variable: 'cartas_perseveraciones',
    tocados: [[0, [], [5]]],
    vecinos: [[1, 5]],
  },
  {
    tabla: 'A-9',
    grupo: '66-80_esc10-24',
    variable: 'visoespacial_perseveraciones',
    tocados: [
      [5, [], [1]],
      [12, [], [1]],
    ],
    vecinos: [[4, 1]],
  },
  {
    tabla: 'A-9',
    grupo: '66-80_esc10-24',
    variable: 'visoespacial_errores_orden',
    tocados: [
      [10, [], [1]],
      [20, [], [1]],
    ],
    vecinos: [[9, 1]],
  },
  ...(
    ['juego_puntuacion_total', 'semantica_abstractas', 'semantica_total_categorias'] as const
  ).map((variable): ErrataDeA => ({
    tabla: 'A-9',
    grupo: '66-80_esc10-24',
    variable,
    tocados: [[0, [], []]],
    vecinos: [[1, 2]],
  })),
]

function elegidas(opciones: readonly { eleccion: Eleccion }[]): Eleccion[] {
  return opciones.map(({ eleccion }) => eleccion).sort()
}

describe.each([...TABLA_A, ...ADICIONALES])(
  'tabla $tabla, $grupo, $variable',
  ({ grupo: id, variable, tocados, vecinos }) => {
    const g = grupo(id)

    it.each(tocados)('con %i muestra lo impreso y lo propuesto, y espera', (valor, impresos, propuestos) => {
      const { estado, decision } = codificar(g, variable, valor, {})
      expect(estado).toBe('pendiente')
      if (!decision) throw new Error('falta la decisión')
      expect(elegidas(decision.opciones.filter(({ impresa }) => impresa))).toEqual(impresos)
      expect(elegidas(decision.opciones.filter(({ propuesta }) => propuesta))).toEqual(propuestos)
      expect(decision.impreso).not.toBe('')
      expect(decision.motivo).not.toBe('')
      expect(decision.propuesto === null).toBe(propuestos.length === 0)

      for (const codigo of [...impresos, ...propuestos]) {
        expect(codificar(g, variable, valor, { [decision.id]: codigo })).toMatchObject({
          estado: 'codificada',
          codigo,
          decision: { eleccion: codigo },
        })
      }
    })

    it.each(vecinos)('no toca el %i: código %i', (valor, codigo) => {
      expect(codificar(g, variable, valor, {})).toMatchObject({
        estado: 'codificada',
        codigo,
        decision: null,
      })
    })
  },
)

/** Tabla B: natural, normalizadas impresas y propuestas. */
type ValorB = [natural: number, impresas: Eleccion[], propuestas: Eleccion[]]
type ErrataDeB = {
  tabla: string
  grupo: IdGrupo
  columna: Columna
  tocados: ValorB[]
  /** Naturales que no espera ninguna decisión, con su normalizada. */
  cerrados: [natural: number, normalizada: number][]
}

const TABLA_B: ErrataDeB[] = [
  {
    tabla: 'B-1',
    grupo: '6-7',
    columna: 'PFA',
    tocados: [[9, [10], [110]]],
    cerrados: [
      [8, 103],
      [10, 117],
    ],
  },
  {
    tabla: 'B-2',
    grupo: '8-9',
    columna: 'DL',
    // Interpolación entre 166 (108) y 184 (120): 12 puntos en 18 pasos.
    tocados: [
      [167, [], [109]],
      [168, [], [109]],
      [169, [], [110]],
      [175, [], [114]],
      [183, [], [119]],
    ],
    cerrados: [
      [166, 108],
      [184, 120],
    ],
  },
  {
    tabla: 'B-3',
    grupo: '10-11',
    columna: 'TOTAL',
    tocados: [[391, [80], [90]]],
    cerrados: [
      [390, 89],
      [392, 91],
    ],
  },
  {
    tabla: 'B-4',
    grupo: '12-13',
    columna: 'OM',
    tocados: [
      [193, [], [91]],
      [196, [91, 99], [99]],
    ],
    cerrados: [
      [192, 88],
      [194, 94],
      [195, 96],
      [197, 102],
    ],
  },
  {
    tabla: 'B-4',
    grupo: '12-13',
    columna: 'TOTAL',
    tocados: [
      [353, [], [55]],
      [402, [93, 94], [93]],
      [403, [], [94]],
      [412, [100, 101], [100]],
      [413, [], [101]],
    ],
    // El 352 está repetido, pero las dos filas dan 55: no hay nada que elegir.
    cerrados: [
      [352, 55],
      [354, 57],
      [404, 94],
      [414, 102],
    ],
  },
  {
    tabla: 'B-5',
    grupo: '14-15',
    columna: 'TOTAL',
    tocados: [
      [378, [64, 65], [64]],
      [379, [], [65]],
      [42, [101], ['fuera-de-tabla']],
      [422, [], [101]],
    ],
    cerrados: [
      [377, 63],
      [380, 66],
      [421, 100],
      [423, 102],
    ],
  },
  {
    tabla: 'B-7',
    grupo: '16-30_esc4-9',
    columna: 'TOTAL',
    tocados: [[359, [84], [81, 82]]],
    cerrados: [
      [358, 81],
      [360, 82],
    ],
  },
  {
    tabla: 'B-10',
    grupo: '31-55_esc10-24',
    columna: 'DL',
    tocados: [[135, ['fuera-de-tabla'], [45]]],
    // Las dos filas del 136 dan 45.
    cerrados: [
      [136, 45],
      [137, 46],
    ],
  },
  {
    tabla: 'B-10',
    grupo: '56-65_esc10-24',
    columna: 'DL',
    tocados: [[209, [112], [120]]],
    cerrados: [
      [208, 119],
      [210, 121],
    ],
  },
  {
    tabla: 'B-10',
    grupo: '56-65_esc10-24',
    columna: 'TOTAL',
    tocados: [[404, [108], [100]]],
    cerrados: [
      [403, 99],
      [405, 101],
    ],
  },
]

it('se prueban las 16 erratas de las tablas A y B', () => {
  const clave = (tabla: string, id: string, puntuacion: string) => `${tabla} ${id} ${puntuacion}`
  const delJson = DATOS.erratas
    .filter(({ tabla }) => tabla !== 'Perfil')
    .map(({ tabla, grupo: id, variable }) => clave(tabla, id, variable))
  const probadas = [
    ...TABLA_A.map(({ tabla, grupo: id, variable }) => clave(tabla, id, variable)),
    ...TABLA_B.map(({ tabla, grupo: id, columna }) => clave(tabla, id, columna)),
  ]
  expect(delJson).toHaveLength(16)
  // La B-5 tiene dos erratas en la misma columna: el 378 repetido y el «42».
  expect(new Set(probadas)).toEqual(new Set(delJson))
})

describe.each(TABLA_B)('tabla $tabla, $grupo, $columna', ({ grupo: id, columna, tocados, cerrados }) => {
  const leerColumna = (elecciones: Record<string, Eleccion>, natural: number) => {
    const resultado = conBaremo({ ...evaluacionQueSuma(id, columna, natural), elecciones })
    return {
      resultado,
      calculada: columna === 'TOTAL' ? resultado.total : resultado.areas[columna],
    }
  }

  it.each(tocados)('una evaluación que suma %i no se cierra hasta elegir', (natural, impresas, propuestas) => {
    const { resultado, calculada } = leerColumna({}, natural)
    expect(calculada).toMatchObject({ estado: 'pendiente', natural, normalizada: null, niveles: [] })
    expect(resultado.cerrable).toBe(false)

    const decision = resultado.pendientes.find(({ puntuaciones }) => puntuaciones.includes(columna))
    if (!decision) throw new Error('falta la decisión')
    const errata = DATOS.erratas.find(
      (e) => e.grupo === id && e.variable === columna && e.impreso === decision.impreso,
    )
    expect(decision).toMatchObject({ propuesto: errata?.propuesto, motivo: errata?.motivo })
    expect(elegidas(decision.opciones.filter(({ impresa }) => impresa))).toEqual(impresas)
    expect(elegidas(decision.opciones.filter(({ propuesta }) => propuesta))).toEqual(propuestas)

    for (const eleccion of [...impresas, ...propuestas]) {
      const cerrada = leerColumna({ [decision.id]: eleccion }, natural)
      expect(cerrada.calculada.estado).toBe('completa')
      expect(cerrada.calculada.normalizada).toEqual(
        eleccion === 'fuera-de-tabla'
          ? { tipo: 'menor', limite: 45 }
          : { tipo: 'exacta', valor: eleccion },
      )
      // La elección queda anotada con su origen, para el informe.
      const origen = impresas.includes(eleccion)
        ? propuestas.includes(eleccion)
          ? 'impreso y propuesto'
          : 'impreso'
        : 'propuesto'
      expect(cerrada.resultado.tomadas).toContainEqual(
        expect.objectContaining({ id: decision.id, eleccion, origen }),
      )
    }
  })

  it.each(cerrados)('el natural %i da %i sin preguntar', (natural, normalizada) => {
    expect(leerColumna({}, natural).calculada).toMatchObject({
      estado: 'completa',
      normalizada: { tipo: 'exacta', valor: normalizada },
      decision: null,
    })
  })
})

describe('erratas que no cambian el resultado', () => {
  it.each([
    ['12-13', 'TOTAL', 352],
    ['31-55_esc10-24', 'DL', 136],
  ] as const)('%s, %s, natural %i: avisa sin preguntar', (id, columna, natural) => {
    const { avisos } = conBaremo(evaluacionQueSuma(id, columna, natural))
    expect(avisos).toContainEqual(
      expect.objectContaining({ clase: 'errata', puntuaciones: [columna] }),
    )
  })
})

describe('erratas del perfil', () => {
  it('6-7 años, juego de cartas: «19.21» no se lee; se propone 19-21, nivel 10', () => {
    for (const valor of [19, 20, 21]) {
      const ubicacion = ubicarEnPerfil(grupo('6-7'), 'juego_puntuacion_total', valor, {})
      expect(ubicacion).toMatchObject({
        estado: 'pendiente',
        decision: {
          impreso: '19.21',
          propuesto: '19-21',
          opciones: [{ eleccion: 10, impresa: false, propuesta: true }],
        },
      })
    }
  })

  it.each([
    ['56-65_esc10-24', 'cartas_tiempo', 127, 18, 19],
    ['66-80_esc10-24', 'resta40_aciertos', 13, 14, 16],
    ['66-80_esc10-24', 'stroopB_tiempo', 30, 17, 18],
    ['66-80_esc10-24', 'stroopB_aciertos', 76, 1, 6],
  ] as const)('%s, %s = %i cae en dos celdas: intervalo de %i a %i', (id, variable, valor, desde, hasta) => {
    const ubicacion = ubicarEnPerfil(grupo(id), variable, valor, {})
    expect(ubicacion).toMatchObject({ estado: 'ubicada', nivel: { tipo: 'celda', desde, hasta } })
    expect(ubicacion.estado === 'ubicada' && ubicacion.errata).toBeTruthy()
  })

  it.each([
    ['56-65_esc10-24', 'stroopA_errores_stroop', [12, 18]],
    ['66-80_esc10-24', 'resta40_aciertos', [12]],
    ['66-80_esc10-24', 'fluidez_aciertos', [33, 34]],
    ['66-80_esc10-24', 'stroopB_aciertos', [79]],
  ] as const)('%s, %s: sin celda y sin propuesta, no sugiere ninguna', (id, variable, valores) => {
    for (const valor of valores) {
      expect(ubicarEnPerfil(grupo(id), variable, valor, {})).toMatchObject({
        estado: 'pendiente',
        decision: { propuesto: null, opciones: [] },
      })
    }
  })

  it.each([
    ['56-65_esc10-24', 'stroopA_tiempo', 25, 18],
    ['66-80_esc10-24', 'refranes_tiempo', 75, 11],
    ['66-80_esc10-24', 'stroopB_tiempo', 31, 17],
    ['66-80_esc10-24', 'stroopB_tiempo', 47, 16],
    ['66-80_esc10-24', 'stroopB_tiempo', 56, 15],
  ] as const)('%s, %s = %i: celda impresa al revés, pide confirmar el nivel %i', (id, variable, valor, nivel) => {
    const g = grupo(id)
    const ubicacion = ubicarEnPerfil(g, variable, valor, {})
    if (ubicacion.estado !== 'pendiente') throw new Error('debía preguntar')
    expect(ubicacion.decision.opciones).toEqual([
      { eleccion: nivel, impresa: true, propuesta: false },
    ])
    expect(ubicarEnPerfil(g, variable, valor, { [ubicacion.decision.id]: nivel })).toMatchObject({
      estado: 'ubicada',
      nivel: { tipo: 'celda', desde: nivel, hasta: nivel },
    })
  })
})

describe('cómo se guarda una elección', () => {
  const g = grupo('16-30_esc10-24')
  const id = 'codigo:16-30_esc10-24:resta40_tiempo:75'

  it('admite un código propio cuando no hay propuesta', () => {
    expect(codificar(g, 'resta40_tiempo', 75, { [id]: 2 })).toMatchObject({
      estado: 'codificada',
      codigo: 2,
      decision: { origen: 'propio' },
    })
  })

  it('admite dejarla sin código: el área queda incompleta y la evaluación se puede cerrar', () => {
    const base = evaluacionQueSuma('16-30_esc10-24', 'DL', 200)
    const naturales = { ...base.naturales, resta40_tiempo: 75 }
    const resultado = conBaremo({ ...base, naturales, elecciones: { [id]: 'sin-valor' } })
    expect(resultado.areas.DL).toMatchObject({ estado: 'incompleta', natural: null })
    expect(resultado.total.estado).toBe('incompleta')
    expect(resultado.cerrable).toBe(true)
  })

  it.each([0, 6, 2.5, 'sube', 'fuera-de-tabla'] as const)('rechaza %s como código', (eleccion) => {
    expect(codificar(g, 'resta40_tiempo', 75, { [id]: eleccion }).estado).toBe('pendiente')
  })

  it('no arrastra la elección si cambia la puntuación', () => {
    expect(codificar(g, 'resta40_tiempo', 76, { [id]: 2 }).estado).toBe('pendiente')
  })

  it('no aplica una elección donde no hay duda', () => {
    const elecciones = { 'codigo:31-55_esc10-24:laberintos_atravesar:3': 5 }
    const resultado = conBaremo({ ...casoDelManual(), elecciones })
    expect(resultado.areas.OM.natural).toBe(193)
    expect(resultado.tomadas).toEqual([])
  })

  it('una normalizada propia no puede salirse de su columna', () => {
    const om = normalizar(grupo('12-13'), 'OM', 193, {})
    if (om.estado !== 'pendiente') throw new Error('debía preguntar')
    const elegir = (eleccion: Eleccion) =>
      normalizar(grupo('12-13'), 'OM', 193, { [om.decision.id]: eleccion }).estado
    expect(elegir(90)).toBe('normalizada')
    expect(elegir(43)).toBe('pendiente')
    expect(elegir(133)).toBe('pendiente')
  })
})
