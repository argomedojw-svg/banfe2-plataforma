import { describe, expect, it } from 'vitest'
import { comparar, DATOS, filaDeTablaA, filasCercanas } from '../src/motor'
import { casoDelManual, conBaremo, grupo } from './ayudas/evaluaciones'

describe('lo impreso alrededor de una puntuación', () => {
  it('las cinco celdas de la tabla A, con las que están en blanco', () => {
    expect(filaDeTablaA(grupo('31-55_esc10-24'), 'laberintos_atravesar')).toEqual([
      { codigo: 1, rango: { min: 2, max: null } },
      { codigo: 2, rango: { min: 1, max: 1 } },
      { codigo: 3, rango: null },
      { codigo: 4, rango: { min: 0, max: 0 } },
      { codigo: 5, rango: null },
    ])
  })

  it('una natural directa no tiene fila en la tabla A', () => {
    expect(filaDeTablaA(grupo('31-55_esc10-24'), 'suma_aciertos')).toBeNull()
  })

  const naturales = (...datos: Parameters<typeof filasCercanas>) =>
    filasCercanas(...datos).map(({ natural }) => natural)

  it('las filas vecinas de la tabla B', () => {
    expect(filasCercanas(grupo('31-55_esc10-24'), 'PFA', 18)).toEqual([
      { natural: 16, normalizada: 76, esLaBuscada: false },
      { natural: 17, normalizada: 83, esLaBuscada: false },
      { natural: 18, normalizada: 90, esLaBuscada: true },
      { natural: 19, normalizada: 97, esLaBuscada: false },
      { natural: 20, normalizada: 104, esLaBuscada: false },
    ])
  })

  it('fuera de la tabla enseña el extremo que queda más cerca', () => {
    expect(naturales(grupo('31-55_esc10-24'), 'PFA', 2)).toEqual([9, 10])
    expect(naturales(grupo('31-55_esc10-24'), 'TOTAL', 900)).toEqual([462, 463])
  })

  it('un natural que falta en medio enseña sus vecinos y no el final', () => {
    // La B-5 imprime «42» donde va el 422.
    expect(naturales(grupo('14-15'), 'TOTAL', 422)).toEqual([420, 421, 423, 424])
  })

  it('un natural impreso dos veces enseña las dos filas', () => {
    const repetidos = DATOS.grupos.flatMap((g) =>
      (['OM', 'PFA', 'DL', 'TOTAL'] as const).flatMap((columna) =>
        g.tablaB[columna].flatMap(([natural], i, filas) =>
          filas[i + 1]?.[0] === natural ? [{ g, columna, natural }] : [],
        ),
      ),
    )
    expect(repetidos.length).toBeGreaterThan(0)
    for (const { g, columna, natural } of repetidos) {
      const buscadas = filasCercanas(g, columna, natural).filter(({ esLaBuscada }) => esLaBuscada)
      expect(buscadas).toHaveLength(2)
    }
  })
})

describe('comparar dos evaluaciones', () => {
  const antes = conBaremo(casoDelManual())

  it('da la diferencia en puntos normalizados y avisa del cambio de nivel', () => {
    const { columnas, mismoGrupo } = comparar(
      antes,
      conBaremo(casoDelManual({ stroopB_aciertos: 80 })),
    )
    expect(mismoGrupo).toBe(true)
    expect(columnas.OM).toMatchObject({ diferencia: -12, cambiaDeNivel: true })
    expect(columnas.PFA).toMatchObject({ diferencia: 0, cambiaDeNivel: false })
    expect(columnas.TOTAL).toMatchObject({ diferencia: -3, cambiaDeNivel: false })
  })

  it('sin una normalizada exacta en las dos no calcula la diferencia', () => {
    const incompleta = conBaremo(casoDelManual({ suma_tiempo: 'no-aplicada' }))
    const { columnas } = comparar(antes, incompleta)
    expect(columnas.DL).toMatchObject({ diferencia: null, cambiaDeNivel: false })
    expect(columnas.OM.diferencia).toBe(0)
  })

  it('si cambia el grupo, lo dice y enfrenta también lo que solo se pide en uno', () => {
    const adolescente = conBaremo({ edad: 9, escolaridad: null, naturales: { suma_tiempo: 40 } })
    const { mismoGrupo, puntuaciones } = comparar(adolescente, antes)
    expect(mismoGrupo).toBe(false)
    expect(puntuaciones).toHaveLength(45)
    expect(puntuaciones.find(({ variable }) => variable === 'hanoi4_tiempo')).toMatchObject({
      antes: null,
      despues: { natural: 32 },
    })
  })
})
