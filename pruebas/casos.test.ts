import { describe, expect, it } from 'vitest'
import { DATOS, subtotal } from '../src/motor'
import type { CasoEsperado, Columna } from '../src/motor/tipos'
import { casoDelManual, conBaremo } from './ayudas/evaluaciones'
import { FIGURA_4_1 } from './ayudas/figura41'
import { escribirCaso } from './ayudas/tablaDelCaso'

const COLUMNAS: Columna[] = ['OM', 'PFA', 'DL', 'TOTAL']

/** Pone el resultado del motor en la misma forma que los casos del JSON. */
function resumir({ areas, total }: ReturnType<typeof conBaremo>) {
  const columnas = { ...areas, TOTAL: total }
  const reunir = <T>(leer: (columna: Columna) => T) =>
    Object.fromEntries(COLUMNAS.map((columna) => [columna, leer(columna)]))
  return {
    natural: reunir((columna) => columnas[columna].natural),
    normalizada: reunir((columna) => {
      const { normalizada } = columnas[columna]
      return normalizada?.tipo === 'exacta' ? normalizada.valor : normalizada
    }),
    clasificacion: reunir((columna) => columnas[columna].niveles.join(' o ')),
  } as unknown as CasoEsperado
}

describe('los 33 casos de prueba', () => {
  it.each(DATOS.casos_prueba.map((caso, i) => [i + 1, caso.grupo, caso] as const))(
    'caso %i (%s)',
    (_, id, { edad, escolaridad, naturales, esperado }) => {
      const resultado = conBaremo({ edad, escolaridad, naturales })
      expect(resultado.grupo.id).toBe(id)
      expect(resumir(resultado)).toEqual(esperado)
      // Ninguno toca una errata de las tablas A o B: no debe preguntar nada sobre ellas.
      expect(resultado.pendientes.filter(({ clase }) => clase !== 'perfil')).toEqual([])
    },
  )
})

describe('el caso del manual: 55 años, 17 de escolaridad', () => {
  const resultado = conBaremo(casoDelManual())

  it('da OM 193→85, PFA 18→90, DL 153→58 y total 364→57', () => {
    expect(resumir(resultado)).toEqual({
      natural: { OM: 193, PFA: 18, DL: 153, TOTAL: 364 },
      normalizada: { OM: 85, PFA: 90, DL: 58, TOTAL: 57 },
      clasificacion: {
        OM: 'Normal',
        PFA: 'Normal',
        DL: 'Alteración severa',
        TOTAL: 'Alteración severa',
      },
    })
    expect(resumir(resultado)).toEqual(DATOS.caso_manual.esperado)
  })

  it('coincide con la figura 4-1 en las 45 puntuaciones, salvo en una', () => {
    const sumado = Object.fromEntries(
      Object.values(resultado.areas).flatMap(({ sumandos }) =>
        sumandos.map(({ variable, aporta }) => [variable, aporta]),
      ),
    )
    expect(sumado).toEqual({ ...FIGURA_4_1, senalamiento_perseveraciones: 2 })
  })

  it('separa los subtotales de memoria de trabajo y funciones ejecutivas', () => {
    // El manual imprime 87 y 65: el punto que falta es el de la perseveración mal codificada.
    expect(subtotal(resultado.areas.DL, 'MT')).toBe(88)
    expect(subtotal(resultado.areas.DL, 'FE')).toBe(65)
  })

  it('avisa de que 84 aciertos y 4 errores en Stroop B son incompatibles', () => {
    expect(resultado.avisos).toContainEqual(
      expect.objectContaining({
        clase: 'incoherencia',
        puntuaciones: ['stroopB_aciertos', 'stroopB_errores_stroop'],
      }),
    )
  })

  it('segundo aviso: con 80 aciertos da OM 189→73 y total 360→54', () => {
    const corregido = conBaremo(casoDelManual({ stroopB_aciertos: 80 }))
    expect(resumir(corregido)).toMatchObject({
      natural: { OM: 189, TOTAL: 360 },
      normalizada: { OM: 73, TOTAL: 54 },
      clasificacion: { OM: 'Alteración leve-moderada', TOTAL: 'Alteración severa' },
    })
    expect(corregido.avisos.filter(({ clase }) => clase === 'incoherencia')).toEqual([])
  })

  it('la tabla paso a paso de docs/ sale de este mismo cálculo', async () => {
    await expect(escribirCaso()).toMatchFileSnapshot('../docs/caso-del-manual.md')
  })
})
