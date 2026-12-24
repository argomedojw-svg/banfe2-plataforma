import { describe, expect, it } from 'vitest'
import { calificar, edadCumplida, elegirGrupo, leerNatural, type Variable } from '../src/motor'
import { ID_REDONDEO } from '../src/motor/decisiones'
import type { IdGrupo } from '../src/motor/tipos'
import { casoDelManual, conBaremo, evaluacionQueSuma } from './ayudas/evaluaciones'

describe('grupo normativo', () => {
  it.each([
    [6, null, '6-7'],
    [7, null, '6-7'],
    [8, null, '8-9'],
    [15, null, '14-15'],
    [16, 4, '16-30_esc4-9'],
    [30, 9, '16-30_esc4-9'],
    [30, 10, '16-30_esc10-24'],
    [31, 9, '31-55_esc4-9'],
    [55, 24, '31-55_esc10-24'],
    [56, 10, '56-65_esc10-24'],
    [80, 24, '66-80_esc10-24'],
  ] as [number, number | null, IdGrupo][])('%i años, escolaridad %s: %s', (edad, escolaridad, id) => {
    const seleccion = elegirGrupo(edad, escolaridad)
    expect(seleccion.tipo === 'con-baremo' && seleccion.grupo.id).toBe(id)
  })

  it('antes de los 16 años la escolaridad no cambia el grupo', () => {
    expect(elegirGrupo(12, 2)).toEqual(elegirGrupo(12, null))
  })

  it.each([
    ['menor de 6 años', 5, null, /van de 6 a 80 años/],
    ['mayor de 80 años', 81, 12, /van de 6 a 80 años/],
    ['16 a 55 con menos de 4 de escolaridad', 16, 3, /de 4 a 24 años de escolaridad/],
    ['16 a 55 con menos de 4 de escolaridad', 55, 0, /de 4 a 24 años de escolaridad/],
    ['desde 56 con menos de 10', 56, 9, /de 10 a 24 años de escolaridad/],
    ['desde 56 con menos de 10', 70, 4, /de 10 a 24 años de escolaridad/],
    ['más de 24 de escolaridad', 40, 25, /de 4 a 24 años de escolaridad/],
  ])('sin baremo: %s (%i años, %s)', (_, edad, escolaridad, motivo) => {
    const resultado = calificar({ edad, escolaridad, naturales: { laberintos_atravesar: 1 } })
    expect(resultado).toEqual({
      tipo: 'sin-baremo',
      motivo: expect.stringMatching(motivo),
      avisos: [],
    })
  })

  it('sin baremo también revisa lo que se registra', () => {
    const naturales = { stroopA_aciertos: 90, stroopB_aciertos: 80, stroopB_errores_stroop: 10 }
    const { avisos } = calificar({ edad: 85, escolaridad: 12, naturales })
    expect(avisos.map(({ clase, puntuaciones }) => [clase, puntuaciones])).toEqual([
      ['imposible', ['stroopA_aciertos']],
      ['incoherencia', ['stroopB_aciertos', 'stroopB_errores_stroop']],
    ])
  })

  it('desde los 16 años pide la escolaridad antes de elegir', () => {
    expect(elegirGrupo(20, null).tipo).toBe('falta-escolaridad')
  })

  it.each([
    [40.5, 12],
    [-1, 12],
    [40, 9.5],
  ])('rechaza edad %s o escolaridad %s', (edad, escolaridad) => {
    expect(() => elegirGrupo(edad, escolaridad)).toThrow(/años completos/)
  })
})

describe('edad en años cumplidos a la fecha de evaluación', () => {
  it.each([
    ['la víspera del cumpleaños', '1970-05-20', '2026-05-19', 55],
    ['el día del cumpleaños', '1970-05-20', '2026-05-20', 56],
    ['en un mes anterior', '1970-12-31', '2026-01-01', 55],
    ['nacido el 29 de febrero, el 28', '2008-02-29', '2026-02-28', 17],
    ['nacido el 29 de febrero, el 1 de marzo', '2008-02-29', '2026-03-01', 18],
    ['el mismo día', '2026-01-05', '2026-01-05', 0],
  ])('%s', (_, nacimiento, evaluacion, edad) => {
    expect(edadCumplida(nacimiento, evaluacion)).toBe(edad)
  })

  it('un día decide el grupo: 55 y 56 años tienen tablas distintas', () => {
    const grupoEl = (fecha: string) => elegirGrupo(edadCumplida('1970-05-20', fecha), 17)
    expect(grupoEl('2026-05-19')).toMatchObject({ grupo: { id: '31-55_esc10-24' } })
    expect(grupoEl('2026-05-20')).toMatchObject({ grupo: { id: '56-65_esc10-24' } })
  })

  it.each([
    ['2026-02-30', '2026-03-01'],
    ['20/05/1970', '2026-03-01'],
    ['2026-03-02', '2026-03-01'],
  ])('rechaza %s como nacimiento', (nacimiento, evaluacion) => {
    expect(() => edadCumplida(nacimiento, evaluacion)).toThrow(RangeError)
  })
})

describe('subpruebas que no corresponden o faltan', () => {
  it('lo que no se pide en el grupo no se suma, y se avisa', () => {
    const base = evaluacionQueSuma('6-7', 'DL', 80)
    const resultado = conBaremo({
      ...base,
      naturales: { ...base.naturales, stroopA_aciertos: 80, ordenamiento_1: 2 },
    })
    expect(resultado.areas.OM.natural).toBe(conBaremo(base).areas.OM.natural)
    expect(resultado.areas.DL.natural).toBe(80)
    expect(resultado.avisos).toContainEqual(
      expect.objectContaining({
        clase: 'no-corresponde',
        puntuaciones: ['stroopA_aciertos', 'ordenamiento_1'],
      }),
    )
  })

  it('un 999 en una subprueba que no se pide no merece aviso', () => {
    const base = evaluacionQueSuma('6-7', 'DL', 80)
    const { avisos } = conBaremo({
      ...base,
      naturales: { ...base.naturales, stroopA_aciertos: 999, hanoi4_tiempo: 'no-aplicada' },
    })
    expect(avisos.filter(({ clase }) => clase === 'no-corresponde')).toEqual([])
  })

  it('con 8-9 años, y con 31-55 y escolaridad 4-9, no se pide la lista 3', () => {
    for (const id of ['8-9', '31-55_esc4-9'] as const) {
      const { areas } = conBaremo(evaluacionQueSuma(id, 'DL', 150))
      const pedidas = areas.DL.sumandos.map(({ variable }) => variable)
      expect(pedidas).toContain('ordenamiento_2')
      expect(pedidas).not.toContain('ordenamiento_3')
    }
  })

  it('una subprueba no aplicada deja el área y el total sin normalizar', () => {
    const { areas, total, cerrable } = conBaremo(casoDelManual({ stroopB_aciertos: 'no-aplicada' }))
    expect(areas.OM).toMatchObject({ estado: 'incompleta', natural: null, normalizada: null })
    expect(total).toMatchObject({ estado: 'incompleta', natural: null, normalizada: null })
    expect(areas.PFA).toMatchObject({ estado: 'completa', natural: 18 })
    expect(cerrable).toBe(true)
  })

  it('distingue no aplicada, sin registrar y cero', () => {
    const { stroopB_aciertos: _, ...sinRegistrar } = casoDelManual().naturales
    const leer = (naturales: typeof sinRegistrar) => {
      const { areas, cerrable } = conBaremo({ edad: 55, escolaridad: 17, naturales })
      const sumando = areas.OM.sumandos.find(({ variable }) => variable === 'stroopB_aciertos')
      return [sumando?.estado, areas.OM.natural, cerrable]
    }
    expect(leer(sinRegistrar)).toEqual(['sin-registrar', null, false])
    expect(leer(casoDelManual({ stroopB_aciertos: 'no-aplicada' }).naturales)).toEqual([
      'no-aplicada',
      null,
      true,
    ])
    expect(leer(casoDelManual({ stroopB_aciertos: 0 }).naturales)).toEqual(['calculado', 109, true])
  })

  it('el 999 del manual es «no aplicada», nunca un número', () => {
    const { areas } = conBaremo(casoDelManual({ hanoi4_tiempo: 999 }))
    expect(areas.DL).toMatchObject({ estado: 'incompleta', natural: null })
  })
})

describe('ordenamiento alfabético', () => {
  it('lista no lograda: natural 0 y código 0', () => {
    const { areas, perfil } = conBaremo(casoDelManual())
    expect(areas.DL.sumandos.find(({ variable }) => variable === 'ordenamiento_2')).toMatchObject({
      natural: 0,
      codigo: 0,
      aporta: 0,
    })
    // En el perfil no hay celda para 0. Leído como número quedaría por encima del 1.
    expect(perfil.find(({ variable }) => variable === 'ordenamiento_2')).toMatchObject({
      estado: 'sin-celda',
      nivel: null,
    })
  })
})

describe('totales fuera de la tabla B', () => {
  it.each([
    ['31-55_esc10-24', 'OM', 178, { tipo: 'menor', limite: 43 }, 'Alteración severa'],
    ['31-55_esc10-24', 'PFA', 25, { tipo: 'mayor', limite: 131 }, 'Normal alto'],
    ['31-55_esc10-24', 'DL', 250, { tipo: 'mayor', limite: 130 }, 'Normal alto'],
    ['31-55_esc10-24', 'DL', 134, { tipo: 'menor', limite: 45 }, 'Alteración severa'],
    // Entre el «42» mal impreso y el 355: está por debajo de la tabla, no dentro.
    ['14-15', 'TOTAL', 200, { tipo: 'menor', limite: 45 }, 'Alteración severa'],
  ] as const)('%s, %s con %i: no extrapola', (id, columna, natural, normalizada, nivel) => {
    const { areas, total } = conBaremo(evaluacionQueSuma(id, columna, natural))
    const calculada = columna === 'TOTAL' ? total : areas[columna]
    expect(calculada).toMatchObject({ estado: 'completa', natural, normalizada, niveles: [nivel] })
  })
})

describe('juego de cartas con puntuación negativa', () => {
  const evaluacion = casoDelManual({ juego_puntuacion_total: -5 })

  it('es válida, pero la tabla A no la codifica: pide el código sin sugerir ninguno', () => {
    const { areas, pendientes, avisos } = conBaremo(evaluacion)
    expect(avisos.filter(({ clase }) => clase === 'imposible')).toEqual([])
    expect(areas.OM.estado).toBe('pendiente')
    expect(pendientes).toEqual([
      expect.objectContaining({
        puntuaciones: ['juego_puntuacion_total'],
        propuesto: null,
        opciones: [],
        motivo: expect.stringMatching(/negativas/),
      }),
    ])
  })

  it('con el código elegido, el área se cierra', () => {
    const [decision] = conBaremo(evaluacion).pendientes
    const elecciones = { [decision?.id ?? '']: 1 }
    const { areas, tomadas } = conBaremo({ ...evaluacion, elecciones })
    // En el caso original esta puntuación aportaba 4.
    expect(areas.OM.natural).toBe(190)
    expect(tomadas).toEqual([expect.objectContaining({ eleccion: 1, origen: 'propio' })])
  })
})

describe('redondeo de las naturales', () => {
  it.each([
    // Los dos ejemplos del manual, con el promedio de animales.
    [3.4, 3],
    [4.6, 5],
  ])('%s se anota como %i', (registrado, natural) => {
    const { areas, pendientes } = conBaremo(
      casoDelManual({ semantica_promedio_animales: registrado }),
    )
    const sumando = areas.DL.sumandos.find((s) => s.variable === 'semantica_promedio_animales')
    expect(sumando).toMatchObject({ registrado, natural })
    expect(pendientes).toEqual([])
  })

  it('0.5 exacto en los refranes espera tu decisión', () => {
    const evaluacion = casoDelManual({ refranes_aciertos: 3.5 })
    const { areas, total, pendientes } = conBaremo(evaluacion)
    expect(areas.PFA).toMatchObject({ estado: 'pendiente', natural: null })
    expect(total.estado).toBe('pendiente')
    expect(pendientes).toEqual([
      expect.objectContaining({
        id: ID_REDONDEO,
        propuesto: null,
        puntuaciones: ['refranes_aciertos'],
      }),
    ])

    // Un punto natural mueve siete normalizados: por eso no se decide solo.
    const decidir = (criterio: 'sube' | 'baja') =>
      conBaremo({ ...evaluacion, elecciones: { [ID_REDONDEO]: criterio } }).areas.PFA
    expect(decidir('sube')).toMatchObject({ natural: 18, normalizada: { valor: 90 } })
    expect(decidir('baja')).toMatchObject({ natural: 17, normalizada: { valor: 83 } })
  })

  it('un solo criterio vale para todas las puntuaciones con 0.5', () => {
    const evaluacion = casoDelManual({ refranes_aciertos: 3.5, laberintos_tiempo: 45.5 })
    expect(conBaremo(evaluacion).pendientes).toEqual([
      expect.objectContaining({ puntuaciones: ['refranes_aciertos', 'laberintos_tiempo'] }),
    ])
    const { areas } = conBaremo({ ...evaluacion, elecciones: { [ID_REDONDEO]: 'baja' } })
    const naturales = [...areas.PFA.sumandos, ...areas.DL.sumandos]
      .filter(({ registrado, natural }) => registrado !== natural)
      .map(({ natural }) => natural)
    expect(naturales).toEqual([3, 45])
  })
})

describe('Torre de Hanoi', () => {
  const improbables = (cambios: Parameters<typeof casoDelManual>[0]) =>
    conBaremo(casoDelManual(cambios)).avisos.filter(({ clase }) => clase === 'improbable')

  it('con 14 movimientos en la de 4 discos avisa, pero califica', () => {
    expect(improbables({ hanoi4_movimientos: 14 })).toEqual([
      expect.objectContaining({ texto: expect.stringMatching(/menos de 15/) }),
    ])
    expect(conBaremo(casoDelManual({ hanoi4_movimientos: 14 })).areas.DL.natural).toBe(153)
    expect(improbables({ hanoi4_movimientos: 15 })).toEqual([])
    expect(improbables({ hanoi3_movimientos: 7 })).toEqual([])
  })

  it('por debajo del mínimo no da el código 5: pregunta', () => {
    const { areas, pendientes } = conBaremo(casoDelManual({ hanoi3_movimientos: 5 }))
    expect(areas.DL.estado).toBe('pendiente')
    expect(pendientes).toEqual([
      expect.objectContaining({ propuesto: null, motivo: expect.stringMatching(/suspendió/) }),
    ])
  })
})

describe('valores imposibles e improbables', () => {
  it.each([
    ['senalamiento_aciertos', 26],
    ['resta40_aciertos', 14],
    ['resta100_aciertos', 15],
    ['suma_aciertos', 21],
    ['cartas_aciertos', 65],
    ['stroopA_aciertos', 85],
    ['refranes_aciertos', 5.5],
    ['refranes_aciertos', 3.3],
    ['visoespacial_secuencia_maxima', 5],
    ['ordenamiento_1', 6],
    ['juego_riesgo_pct', 101],
    ['semantica_puntuacion_total', 37],
    ['laberintos_atravesar', -1],
    ['laberintos_atravesar', 1.5],
    ['suma_tiempo', 0],
    ['suma_tiempo', Number.NaN],
  ] as [Variable, number][])('%s no puede valer %s', (variable, valor) => {
    const { avisos, total, cerrable } = conBaremo(casoDelManual({ [variable]: valor }))
    expect(avisos).toContainEqual(
      expect.objectContaining({ clase: 'imposible', puntuaciones: [variable] }),
    )
    expect(total).toMatchObject({ estado: 'incompleta', natural: null })
    expect(cerrable).toBe(false)
  })

  it.each([
    [7, 'laberintos_tiempo', 300, 301],
    [8, 'laberintos_tiempo', 240, 241],
    [7, 'hanoi3_tiempo', 300, 301],
    [8, 'hanoi3_tiempo', 240, 241],
    [10, 'hanoi4_tiempo', 240, 241],
    [10, 'cartas_tiempo', 600, 601],
    [10, 'suma_tiempo', 300, 301],
  ] as [number, Variable, number, number][])(
    '%i años, %s: %i s cabe en el límite y %i s avisa sin bloquear',
    (edad, variable, dentro, fuera) => {
      const id = edad === 7 ? '6-7' : edad === 8 ? '8-9' : '10-11'
      const base = evaluacionQueSuma(id, 'DL', 100)
      const avisar = (valor: number) =>
        conBaremo({ ...base, edad, naturales: { ...base.naturales, [variable]: valor } })
          .avisos.filter(({ clase, puntuaciones }) => clase === 'improbable' && puntuaciones.includes(variable))
      expect(avisar(dentro)).toEqual([])
      expect(avisar(fuera)).toHaveLength(1)
    },
  )

  it.each([
    ['más cartas que las 64', { cartas_aciertos: 50 }],
    ['más categorías abstractas que en total', { semantica_abstractas: 7 }],
    ['un puntaje que esas categorías no dan', { semantica_puntuacion_total: 17 }],
    ['categorías sin animales suficientes', { semantica_promedio_animales: 1 }],
  ])('avisa si los datos se contradicen: %s', (_, cambios) => {
    const antes = conBaremo(casoDelManual({ stroopB_aciertos: 80 }))
    const despues = conBaremo(casoDelManual({ stroopB_aciertos: 80, ...cambios }))
    const contar = ({ avisos }: typeof antes) =>
      avisos.filter(({ clase }) => clase === 'incoherencia').length
    expect(contar(antes)).toBe(0)
    expect(contar(despues)).toBe(1)
  })

  it('si el puntaje semántico solo puede ser uno, lo dice así', () => {
    const cambios = { semantica_total_categorias: 6, semantica_abstractas: 6 }
    const { avisos } = conBaremo(casoDelManual({ stroopB_aciertos: 80, ...cambios }))
    expect(avisos.map(({ texto }) => texto)).toContain(
      'Con esas categorías, el puntaje es 18, no 16',
    )
  })
})

describe('lectura de lo que se escribe', () => {
  it.each([
    ['suma_tiempo', '90', 90],
    ['suma_tiempo', '1:30', 90],
    ['suma_tiempo', '01:05', 65],
    ['suma_tiempo', ' 45,5 ', 45.5],
    ['refranes_aciertos', '3.5', 3.5],
    ['juego_puntuacion_total', '-5', -5],
    ['juego_puntuacion_total', '−5', -5],
    ['laberintos_atravesar', '0', 0],
    ['laberintos_atravesar', '999', 'no-aplicada'],
  ] as const)('%s «%s» es %s', (variable, escrito, natural) => {
    expect(leerNatural(variable, escrito)).toEqual({ tipo: 'natural', natural })
  })

  it('una casilla vacía no es un cero', () => {
    expect(leerNatural('laberintos_atravesar', '  ')).toEqual({ tipo: 'vacia' })
  })

  it.each([
    ['suma_tiempo', '1:75'],
    ['suma_tiempo', '1 min'],
    ['laberintos_atravesar', '1:30'],
    ['laberintos_atravesar', 'tres'],
    ['laberintos_atravesar', '1e2'],
  ] as const)('%s rechaza «%s»', (variable, escrito) => {
    expect(leerNatural(variable, escrito).tipo).toBe('error')
  })
})

describe('más allá de la última celda del perfil', () => {
  it('sigue siendo el tramo del extremo: la tabla de Hanoi imprime «25» en el nivel 1, no «>25»', () => {
    const { perfil } = conBaremo({
      ...casoDelManual(),
      naturales: { ...casoDelManual().naturales, hanoi3_movimientos: 80 },
    })
    expect(perfil.find(({ variable }) => variable === 'hanoi3_movimientos')).toMatchObject({
      nivel: { tipo: 'menor', limite: 1 },
      niveles: ['Alteración severa'],
    })
  })
})
