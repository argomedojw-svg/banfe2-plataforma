import { describe, expect, it } from 'vitest'
import { cadenaDe, cadenaDePerfil, type Seccion, type Variable } from '../src/motor'
import { ID_REDONDEO } from '../src/motor/decisiones'
import type { Columna } from '../src/motor/tipos'
import { casoDelManual, conBaremo, evaluacionQueSuma } from './ayudas/evaluaciones'

const textos = (
  evaluacion: Parameters<typeof conBaremo>[0],
  puntuacion: Variable | Seccion | Columna,
): string[] => cadenaDe(conBaremo(evaluacion), puntuacion).map(({ texto }) => texto)

const enPerfil = (evaluacion: Parameters<typeof conBaremo>[0], variable: Variable): string[] =>
  cadenaDePerfil(conBaremo(evaluacion), variable).map(({ texto }) => texto)

describe('¿de dónde sale este número?', () => {
  it('una puntuación codificada: natural, celda, código, suma, normalizada y nivel', () => {
    expect(cadenaDe(conBaremo(casoDelManual()), 'laberintos_atravesar')).toEqual([
      { texto: 'Puntuación natural: 3', fuente: 'Registro de la evaluación' },
      {
        texto: '3 está en la celda «2 o más»: código 1',
        fuente: 'Tabla A-9 (31 a 55 años, escolaridad 10 a 24)',
      },
      {
        texto: 'Orbitomedial: 28 de los códigos + 165 de las naturales directas = 193',
        fuente: 'Protocolo, hoja de resumen',
      },
      {
        texto: '193 en la columna «Orbitomedial»: 85',
        fuente: 'Tabla B-10 (31 a 55 años, escolaridad 10 a 24)',
      },
      {
        texto: 'Nivel: Normal (85 a 115)',
        fuente: 'Manual, cap. 4, «Cálculo de puntuaciones normalizadas»',
      },
    ])
  })

  it('una natural directa no pasa por la tabla A', () => {
    expect(textos(casoDelManual(), 'stroopA_aciertos')[1]).toBe('Suma 81 sin codificar')
  })

  it('el total suma naturales, no normalizadas', () => {
    expect(textos(casoDelManual(), 'TOTAL')).toEqual([
      '193 + 18 + 153 = 364, con las naturales de las tres áreas',
      '364 en la columna «Total de la batería»: 57',
      'Nivel: Alteración severa (69 o menos)',
    ])
  })

  it('una lista no lograda explica su código 0', () => {
    expect(textos(casoDelManual(), 'ordenamiento_2').slice(0, 2)).toEqual([
      'Puntuación natural: 0',
      'Lista no lograda en cinco ensayos: código 0',
    ])
  })

  it('muestra el redondeo', () => {
    const evaluacion = casoDelManual({ semantica_promedio_animales: 5.6 })
    expect(textos(evaluacion, 'semantica_promedio_animales').slice(0, 2)).toEqual([
      'Puntuación natural: 5.6',
      'Se redondea a 6',
    ])
  })

  it('si decidiste el 0.5 exacto, dice que fue elección tuya', () => {
    const evaluacion = casoDelManual({ refranes_aciertos: 3.5 })
    const resultado = conBaremo({ ...evaluacion, elecciones: { [ID_REDONDEO]: 'sube' } })
    expect(cadenaDe(resultado, 'refranes_aciertos').slice(0, 3)).toEqual([
      { texto: 'Puntuación natural: 3.5', fuente: 'Registro de la evaluación' },
      {
        texto: 'Se redondea a 4 porque elegiste que 0.5 exacto sube',
        fuente: 'Decisión tuya: el manual no lo indica',
      },
      { texto: 'Suma 4 sin codificar', fuente: 'Protocolo, hoja de resumen' },
    ])
    expect(textos(evaluacion, 'refranes_aciertos')[1]).toMatch(
      /^Falta tu decisión\. El manual no indica qué hacer con 0\.5 exacto/,
    )
  })

  it('un código elegido por ti queda a la vista', () => {
    const evaluacion = casoDelManual({ juego_puntuacion_total: -5 })
    const elecciones = { 'codigo:31-55_esc10-24:juego_puntuacion_total:-5': 1 }
    const cadena = textos({ ...evaluacion, elecciones }, 'juego_puntuacion_total')
    expect(cadena[1]).toMatch(/^Elegiste 1 \(criterio propio\)\. Impreso: 1: 0 a 2 · 2: 3 a 15/)
    expect(cadena[2]).toBe('Código 1')
  })

  it('un total que decides dejar fuera de la tabla no recibe un número', () => {
    const evaluacion = evaluacionQueSuma('14-15', 'TOTAL', 42)
    const elecciones = { 'normalizada:14-15:TOTAL:42': 'fuera-de-tabla' } as const
    expect(textos({ ...evaluacion, elecciones }, 'TOTAL').slice(1)).toEqual([
      'Elegiste dejarla fuera de la tabla (lo propuesto). Impreso: natural "42" -> 101. Propuesto: 422',
      '42 en la columna «Total de la batería»: por debajo de 45',
      'Nivel: Alteración severa (69 o menos)',
    ])
  })

  it('con una errata sin decidir se detiene y dice qué falta', () => {
    const evaluacion = evaluacionQueSuma('10-11', 'TOTAL', 391)
    expect(textos(evaluacion, 'TOTAL').at(-1)).toBe(
      'Falta tu decisión. Impreso: natural 391 -> 80. Propuesto: 90. Rompe la progresión de la columna',
    )
  })

  it('con la errata decidida deja constancia de lo elegido', () => {
    const evaluacion = evaluacionQueSuma('10-11', 'TOTAL', 391)
    const elecciones = { 'normalizada:10-11:TOTAL:391': 90 }
    expect(textos({ ...evaluacion, elecciones }, 'TOTAL').slice(1)).toEqual([
      'Elegiste 90 (lo propuesto). Impreso: natural 391 -> 80. Propuesto: 90',
      '391 en la columna «Total de la batería»: 90',
      'Nivel: Normal (85 a 115)',
    ])
  })

  it('una subprueba no aplicada no es un cero', () => {
    const evaluacion = casoDelManual({ stroopB_tiempo: 'no-aplicada' })
    expect(textos(evaluacion, 'stroopB_tiempo')).toEqual([
      'No aplicada: el área queda incompleta. No es un cero',
      'Faltan puntuaciones. El manual no da una regla de prorrateo: no se normaliza',
    ])
  })
})

describe('los dos subtotales del área dorsolateral', () => {
  it('una puntuación pasa por su subtotal antes de llegar al área', () => {
    expect(textos(casoDelManual(), 'hanoi4_tiempo').slice(2, 4)).toEqual([
      'Funciones ejecutivas: 46 de los códigos + 19 de las naturales directas = 65',
      'Dorsolateral: 88 de memoria de trabajo + 65 de funciones ejecutivas = 153',
    ])
  })

  it('cada subtotal cuenta solo sus sumandos', () => {
    expect(textos(casoDelManual(), 'MT').slice(0, 2)).toEqual([
      'Memoria de trabajo: 25 de los códigos + 63 de las naturales directas = 88',
      'Dorsolateral: 88 de memoria de trabajo + 65 de funciones ejecutivas = 153',
    ])
  })

  it('si falta algo en uno, el otro sí se suma, pero el área no', () => {
    const evaluacion = casoDelManual({ suma_tiempo: 'no-aplicada' })
    expect(textos(evaluacion, 'MT')).toEqual([
      'Faltan puntuaciones. El manual no da una regla de prorrateo: no se normaliza',
    ])
    expect(textos(evaluacion, 'FE')[0]).toMatch(/^Funciones ejecutivas: .* = 65$/)
  })
})

describe('de dónde sale una casilla del perfil', () => {
  it('natural, celda impresa, nivel y clasificación', () => {
    expect(cadenaDePerfil(conBaremo(casoDelManual()), 'cartas_aciertos')).toEqual([
      { texto: 'Puntuación natural: 19', fuente: 'Registro de la evaluación' },
      {
        texto: '19 está en la celda «17-19» (nivel 2)',
        fuente: 'Tabla del perfil (31 a 55 años, escolaridad 10 a 24)',
      },
      {
        texto: 'Nivel del perfil 2: Alteración severa (1 a 3)',
        fuente: 'Manual, cap. 4, «Perfil general de ejecución»',
      },
    ])
  })

  it('una lista no lograda no tiene celda, y se dice', () => {
    expect(enPerfil(casoDelManual(), 'ordenamiento_2')[1]).toMatch(/no tiene celda/)
  })

  it('una no aplicada no se ubica', () => {
    expect(enPerfil(casoDelManual({ suma_tiempo: 'no-aplicada' }), 'suma_tiempo')).toEqual([
      'No aplicada: no se ubica en el perfil',
    ])
  })

  it('con 0.5 sin decidir, espera', () => {
    const evaluacion = casoDelManual({ refranes_aciertos: 3.5 })
    expect(enPerfil(evaluacion, 'refranes_aciertos')[0]).toMatch(/^Falta tu decisión\. El manual/)
  })

  it('explica una errata del perfil antes y después de decidir', () => {
    // En 6-7 años la celda impresa es «19.21»: el 20 no está en ninguna.
    const evaluacion = { edad: 7, escolaridad: null, naturales: { juego_puntuacion_total: 20 } }
    const [, duda] = enPerfil(evaluacion, 'juego_puntuacion_total')
    expect(duda).toMatch(/^Falta tu decisión\. Impreso: 19\.21\. Propuesto: 19-21\./)

    const elecciones = { 'perfil:6-7:juego_puntuacion_total:20': 10 }
    const decidida = enPerfil({ ...evaluacion, elecciones }, 'juego_puntuacion_total')
    expect(decidida.slice(1)).toEqual([
      'Elegiste 10 (lo propuesto). Impreso: 19.21. Propuesto: 19-21',
      'Nivel del perfil 10: Normal (7 a 13)',
    ])
  })

  it('una que no se pide en el grupo no se ubica', () => {
    const evaluacion = { ...casoDelManual(), edad: 7 }
    expect(enPerfil(evaluacion, 'suma_tiempo')).toEqual([
      'Esta puntuación no se pide en este grupo: no se ubica',
    ])
  })
})
