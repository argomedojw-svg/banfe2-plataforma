import { describe, expect, it } from 'vitest'
import { codigoDe, grupoDe, puntuacionesDe, seSumaTalCual } from '../src/practica/codigos'
import type { Definicion } from '../src/practica/definicion'
import { FLUIDEZ } from '../src/practica/fluidez'
import { ORDENAMIENTO } from '../src/practica/ordenamiento'
import { REFRANES_EN_PRACTICA } from '../src/practica/refranes'
import { RESTA } from '../src/practica/resta'
import {
  compararReto,
  esLaMismaCifra,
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

/** Lo que vale para todos los retos: cada uno se comprueba con el registro de su propio guion. */
function comprobar<C extends DatosDelCaso, M, H extends HojaConTotales>(
  definicion: Definicion<C, M, H>,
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
          expect(codigoDe(grupo, variable, valor), `${variable} = ${valor}`).not.toBeNull()
        }
      }
    })
  })
}

comprobar(SENALAMIENTO)
comprobar(ORDENAMIENTO)
comprobar(RESTA)
comprobar(SUMA)
comprobar(SEMANTICAS)
comprobar(STROOP_A)
comprobar(FLUIDEZ)
comprobar(REFRANES_EN_PRACTICA)
comprobar(VISOESPACIAL)
comprobar(STROOP_B)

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
