import { describe, expect, it } from 'vitest'
import { cadenaDe, type Variable } from '../src/motor'
import { ID_REDONDEO } from '../src/motor/decisiones'
import type { Columna } from '../src/motor/tipos'
import { casoDelManual, conBaremo, evaluacionQueSuma } from './ayudas/evaluaciones'

const textos = (
  evaluacion: Parameters<typeof conBaremo>[0],
  puntuacion: Variable | Columna,
): string[] => cadenaDe(conBaremo(evaluacion), puntuacion).map(({ texto }) => texto)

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
