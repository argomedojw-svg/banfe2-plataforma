import { describe, expect, it } from 'vitest'
import type { Variable } from '../src/motor'
import { codigoDe, grupoDe, puntuacionesDe, seSumaTalCual } from '../src/practica/codigos'
import type { Definicion } from '../src/practica/definicion'
import { FLUIDEZ } from '../src/practica/fluidez'
import { HANOI } from '../src/practica/hanoi'
import { JUEGO } from '../src/practica/juego'
import { METAMEMORIA } from '../src/practica/metamemoria'
import { ORDENAMIENTO } from '../src/practica/ordenamiento'
import { REFRANES_EN_PRACTICA } from '../src/practica/refranes'
import { RESTA } from '../src/practica/resta'
import {
  compararReto,
  type HojaConTotales,
  type Medida,
  type Momento,
  type RegistroEnVivo,
} from '../src/practica/reto'
import { SEMANTICAS } from '../src/practica/semanticas'
import { SENALAMIENTO } from '../src/practica/senalamiento'
import { STROOP_A } from '../src/practica/stroop-a'
import { STROOP_B } from '../src/practica/stroop-b'
import { SUMA } from '../src/practica/suma'
import type { DatosDelCaso } from '../src/practica/tipos'
import { VISOESPACIAL } from '../src/practica/visoespacial'
import { esLaMismaCifra } from '../src/ui/textos'

const TOLERANCIA = 2

const acertar = (momentos: readonly Momento[]): RegistroEnVivo<unknown>['decidido'] =>
  Object.fromEntries(
    momentos.flatMap((momento, i) => {
      if (momento.tipo !== 'decision') return []
      return [[i, momento.pregunta.opciones.find(({ correcta }) => correcta)!.texto]]
    }),
  )

/** Medir hasta que la persona termina, o detenerla justo en el límite. */
const medir = (momentos: readonly Momento[]): Record<number, Medida> =>
  Object.fromEntries(
    momentos.flatMap((momento, i) => {
      if (momento.tipo !== 'acto' || !momento.reloj) return []
      const { termina, reloj } = momento
      const seCumple = reloj.limite !== null && (termina === null || termina > reloj.limite)
      const medida: Medida = seCumple
        ? { cronometro: reloj.limite, suspendido: reloj.limite }
        : { cronometro: termina, suspendido: null }
      return [[i, medida]]
    }),
  )

/** Una variable con dos valores es una decisión que el manual deja abierta. */
type Clave = Partial<Record<Variable, number | readonly number[]>>

/**
 * Lo que vale para todos los retos: cada uno se comprueba con el registro de su propio guion.
 * `claves` son las puntuaciones naturales de cada ejemplo, escritas a mano: si cambia un caso o una
 * regla del motor, aquí se nota.
 */
function comprobar<C extends DatosDelCaso, M, H extends HojaConTotales>(
  definicion: Definicion<C, M, H>,
  claves: Readonly<Record<string, Clave>>,
) {
  const { subprueba, casos, guion, resumen, enBlanco, reto } = definicion
  describe.each(casos.map((caso) => [caso.id, caso] as const))(`${subprueba}: %s`, (_, caso) => {
    const momentos = reto.momentos(caso)
    const { hoja } = guion(caso).at(-1)!.escena
    const perfecto: RegistroEnVivo<H> = {
      hoja,
      decidido: acertar(momentos),
      medidas: medir(momentos),
    }
    const corregir = (registro: RegistroEnVivo<H>) =>
      compararReto(definicion, caso, registro, TOLERANCIA)

    it('el registro del guion no tiene diferencias, y sus totales son los del motor', () => {
      expect(corregir(perfecto).diferencias).toEqual([])
      expect(Object.keys(corregir(perfecto).aciertos).length).toBeGreaterThan(3)
      for (const { clave, valor } of reto.totales(caso, hoja)) {
        expect(hoja.totales[clave], clave).toBe(valor)
      }
    })

    it('llega a las puntuaciones naturales previstas', () => {
      const obtenidas = puntuacionesDe(caso.persona, resumen, hoja.totales)
      expect(
        Object.fromEntries(
          obtenidas.map(({ variable, valores }) => [
            variable,
            valores.length === 1 ? valores[0] : valores,
          ]),
        ),
      ).toEqual(claves[caso.id])
    })

    it('una hoja en blanco se corrige entera', () => {
      const vacia = { hoja: enBlanco(caso), decidido: {}, medidas: {} }
      const { diferencias } = corregir(vacia)
      const decisiones = momentos.filter(({ tipo }) => tipo === 'decision')
      expect(diferencias.length).toBeGreaterThan(decisiones.length)
      for (const { tuyo, correcto, porque } of diferencias) {
        expect(tuyo.length * correcto.length * porque.length).toBeGreaterThan(0)
        expect(`${tuyo} ${correcto} ${porque}`).not.toMatch(/undefined|null|NaN/)
      }
    })

    it('cada error de cuenta conocido se explica con sus palabras', () => {
      for (const { clave, valor, trampas = [] } of reto.totales(caso, hoja)) {
        const utiles = trampas.filter(
          (trampa, i) =>
            trampa.valor !== valor &&
            trampas.findIndex((otra) => otra.valor === trampa.valor) === i,
        )
        for (const trampa of utiles) {
          const mala = { ...hoja, totales: { ...hoja.totales, [clave]: trampa.valor } }
          const { diferencias } = corregir({ ...perfecto, hoja: mala })
          expect(diferencias).toHaveLength(1)
          expect(diferencias[0]!.porque).toBe(trampa.porque)
        }
      }
    })

    it('la mesa se puede ver en cualquier momento, y la hoja se abre donde toca', () => {
      let suya = enBlanco(caso)
      momentos.forEach((momento, i) => {
        suya = reto.abrir?.(suya, caso, i) ?? suya
        for (const segundo of [null, 0, 1, 7.5, 300]) {
          expect(reto.mesaEn(caso, i, segundo)).toBeDefined()
        }
        expect(momento.donde.length).toBeGreaterThan(0)
      })
      expect(reto.mesaEn(caso, momentos.length, null)).toBeDefined()
      expect(reto.consignas(caso).length).toBeGreaterThan(0)
    })

    it('lo que pasa al resumen tiene código en su grupo', () => {
      const grupo = grupoDe(caso.persona)
      const puntuaciones = puntuacionesDe(caso.persona, resumen, hoja.totales)
      expect(puntuaciones.length).toBeGreaterThan(0)
      for (const { variable, valores } of puntuaciones) {
        expect(valores.length, variable).toBeGreaterThan(0)
        if (seSumaTalCual(grupo, variable)) continue
        for (const valor of valores) {
          const codigo = codigoDe(grupo, variable, valor)
          // Una puntuación negativa es válida y ninguna celda la recoge: decide quien califica.
          if (variable === 'juego_puntuacion_total' && valor < 0) expect(codigo).toBeNull()
          else expect(codigo, `${variable} = ${valor}`).not.toBeNull()
        }
      }
    })
  })
}

comprobar(SENALAMIENTO, {
  lucia: { senalamiento_tiempo: 94, senalamiento_perseveraciones: 0, senalamiento_aciertos: 25 },
  tomas: { senalamiento_tiempo: 143, senalamiento_perseveraciones: 2, senalamiento_aciertos: 17 },
  octavio: { senalamiento_tiempo: 300, senalamiento_perseveraciones: 2, senalamiento_aciertos: 16 },
})
comprobar(ORDENAMIENTO, {
  valeria: { ordenamiento_1: 1, ordenamiento_2: 2, ordenamiento_3: 3 },
  bruno: { ordenamiento_1: 3, ordenamiento_2: 4 },
  norma: { ordenamiento_1: 0, ordenamiento_2: 3 },
})
comprobar(RESTA, {
  irene: { resta40_aciertos: 13, resta40_tiempo: 38, resta100_aciertos: 14, resta100_tiempo: 84 },
  joaquin: { resta40_aciertos: 12, resta40_tiempo: 126 },
  teresa: { resta40_aciertos: 13, resta40_tiempo: 58, resta100_aciertos: 10, resta100_tiempo: 300 },
})
comprobar(SUMA, {
  hugo: { suma_aciertos: 20, suma_tiempo: 43 },
  renata: { suma_aciertos: 19, suma_tiempo: 138 },
  aurelio: { suma_aciertos: 19, suma_tiempo: 88 },
})
comprobar(SEMANTICAS, {
  julia: { semantica_abstractas: 3, semantica_total_categorias: 8, semantica_promedio_animales: 5, semantica_puntuacion_total: 17 },
  leo: { semantica_total_categorias: 4, semantica_promedio_animales: 3, semantica_puntuacion_total: 8 },
  esteban: { semantica_abstractas: 3, semantica_total_categorias: 6, semantica_promedio_animales: [5,6], semantica_puntuacion_total: 14 },
})
comprobar(STROOP_A, {
  natalia: { stroopA_aciertos: 83, stroopA_tiempo: 82, stroopA_errores_stroop: 1 },
  ivan: { stroopA_aciertos: 78, stroopA_tiempo: 168, stroopA_errores_stroop: 4 },
  carmen: { stroopA_aciertos: 76, stroopA_tiempo: 143, stroopA_errores_stroop: 2 },
})
comprobar(FLUIDEZ, {
  daniela: { fluidez_perseveraciones: 0, fluidez_aciertos: 19 },
  simon: { fluidez_perseveraciones: 1, fluidez_aciertos: 8 },
  marta: { fluidez_perseveraciones: 2, fluidez_aciertos: 11 },
})
comprobar(JUEGO, {
  rodrigo: { juego_puntuacion_total: 33, juego_riesgo_pct: 28 },
  abril: { juego_puntuacion_total: 2, juego_riesgo_pct: 61 },
  eugenia: { juego_puntuacion_total: -12, juego_riesgo_pct: 68 },
})
comprobar(REFRANES_EN_PRACTICA, {
  pablo: { refranes_aciertos: 5, refranes_tiempo: 106 },
  ximena: { refranes_aciertos: 3, refranes_tiempo: 144 },
  ofelia: { refranes_aciertos: [3,4], refranes_tiempo: 300 },
})
comprobar(HANOI, {
  martin: { hanoi3_movimientos: 7, hanoi3_tiempo: 24, hanoi4_movimientos: 23, hanoi4_tiempo: 97 },
  zoe: { hanoi3_movimientos: 12, hanoi3_tiempo: 139 },
  raul: { hanoi3_movimientos: 8, hanoi3_tiempo: 72, hanoi4_movimientos: 21, hanoi4_tiempo: 240 },
})
comprobar(METAMEMORIA, {
  clara: { metamemoria_neg: 1, metamemoria_pos: 1 },
  nicolas: { metamemoria_neg: 3, metamemoria_pos: 9 },
  amparo: { metamemoria_neg: 5, metamemoria_pos: 1 },
})
comprobar(VISOESPACIAL, {
  paola: { visoespacial_secuencia_maxima: 4, visoespacial_perseveraciones: 0, visoespacial_errores_orden: 0 },
  emilia: { visoespacial_secuencia_maxima: 2, visoespacial_perseveraciones: 1, visoespacial_errores_orden: 4 },
  gonzalo: { visoespacial_secuencia_maxima: 2, visoespacial_perseveraciones: 1, visoespacial_errores_orden: 9 },
})
comprobar(STROOP_B, {
  sergio: { stroopB_aciertos: 83, stroopB_tiempo: 73, stroopB_errores_stroop: 0 },
  alma: { stroopB_aciertos: 80, stroopB_tiempo: 95, stroopB_errores_stroop: 3 },
  rogelio: { stroopB_aciertos: 77, stroopB_tiempo: 120, stroopB_errores_stroop: 7 },
})

describe('cuándo una cifra escrita es la correcta', () => {
  it.each([
    [4.75, 4.75, true],
    [4.8, 4.75, true],
    [4.7, 4.75, true],
    [4.72, 4.75, false],
    [5, 4.75, false],
    [4.67, 14 / 3, true],
    [4.66, 14 / 3, true],
    [4.7, 14 / 3, true],
    [4.5, 14 / 3, false],
    [38, 38, true],
    [38.5, 38, false],
  ])('%d por %d', (escrita, correcta, vale) => {
    expect(esLaMismaCifra(escrita, correcta)).toBe(vale)
  })
})
