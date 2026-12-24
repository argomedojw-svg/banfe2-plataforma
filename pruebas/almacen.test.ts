import { describe, expect, it } from 'vitest'
import {
  cambiosDesdeElCierre,
  crearEvaluacion,
  fotografiar,
  normalizarCodigo,
  revisarCodigo,
  type EvaluacionGuardada,
} from '../src/almacen/evaluacion'
import { calificar, DATOS } from '../src/motor'

function guardada(cambios: Partial<EvaluacionGuardada> = {}): EvaluacionGuardada {
  const { edad, escolaridad, naturales } = DATOS.caso_manual
  return {
    ...crearEvaluacion({ persona: 'P-001', fecha: '2026-12-22', nacimiento: null, edad, escolaridad }),
    naturales: { ...naturales, stroopB_tiempo: 'no-aplicada' },
    elecciones: { 'redondeo:0.5': 'sube', 'codigo:31-55_esc10-24:suma_tiempo:12': 4 },
    revision: 3,
    ...cambios,
  }
}

describe('código de la persona', () => {
  it.each(['P-001', 'eval.7', '2026-A', 'ñ1'])('acepta %s', (codigo) => {
    expect(revisarCodigo(codigo)).toBeNull()
  })

  it.each([
    ['vacío', '', /Escribe un código/],
    ['un nombre', 'Lucía', /parece un nombre/],
    ['nombre y apellido', 'Ana Ruiz 2', /solo letras/],
    ['un DNI', '4'.repeat(8), /DNI/],
    ['demasiado largo', 'P'.repeat(20) + '1', /20 caracteres/],
  ])('rechaza %s', (_, codigo, motivo) => {
    expect(revisarCodigo(codigo)).toMatch(motivo)
  })

  it('no distingue mayúsculas ni espacios alrededor', () => {
    expect(normalizarCodigo(' p-ñ1 ')).toBe('P-Ñ1')
  })
})

describe('cierre', () => {
  it('conserva lo que se leía y nota si después cambia', () => {
    const evaluacion = guardada({ naturales: DATOS.caso_manual.naturales, elecciones: {} })
    const totales = fotografiar(calificar(evaluacion))
    expect(totales?.TOTAL).toEqual({ natural: 364, normalizada: '57', nivel: 'Alteración severa' })

    const cierre = { fecha: '2026-12-22T10:00:00.000Z', totales }
    expect(cambiosDesdeElCierre(cierre, calificar(evaluacion))).toEqual([])
    const conCorreccion = { ...evaluacion.naturales, stroopB_aciertos: 80 }
    expect(cambiosDesdeElCierre(cierre, calificar({ ...evaluacion, naturales: conCorreccion }))).toEqual(
      ['OM', 'TOTAL'],
    )
  })

  it.each([{ normalizada: '60' }, { nivel: 'Normal' }])(
    'nota si la misma suma se leía con otra %o',
    (antes) => {
      const evaluacion = guardada({ naturales: DATOS.caso_manual.naturales, elecciones: {} })
      const totales = fotografiar(calificar(evaluacion))
      if (!totales) throw new Error('El caso del manual tiene baremo')
      const cierre = {
        fecha: '2026-12-22T10:00:00.000Z',
        totales: { ...totales, DL: { ...totales.DL, ...antes } },
      }
      expect(cambiosDesdeElCierre(cierre, calificar(evaluacion))).toEqual(['DL'])
    },
  )

  it('sin baremo no hay totales que conservar', () => {
    expect(fotografiar(calificar(guardada({ edad: 85 })))).toBeNull()
  })
})
