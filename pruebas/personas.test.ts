import { describe, expect, it } from 'vitest'
import { alcanceDe } from '../src/contenido/teoria/edades'
import { DATOS, type IdGrupo } from '../src/motor'
import { PRACTICAS } from '../src/practica'
import { CASOS_DE_CARTAS } from '../src/practica/cartas/casos'
import { compararCartas } from '../src/practica/cartas/comparar'
import { elegidasPorDefecto, guionDeCartas } from '../src/practica/cartas/guion'
import { codigoDe, puntuacionesDe, seSumaTalCual } from '../src/practica/codigos'
import type { Definicion } from '../src/practica/definicion'
import { FLUIDEZ } from '../src/practica/fluidez'
import { HANOI } from '../src/practica/hanoi'
import { JUEGO } from '../src/practica/juego'
import { CASOS_DE_LABERINTOS } from '../src/practica/laberintos/casos'
import { compararLaberintos } from '../src/practica/laberintos/comparar'
import { guionDeLaberintos } from '../src/practica/laberintos/guion'
import { METAMEMORIA } from '../src/practica/metamemoria'
import { ORDENAMIENTO } from '../src/practica/ordenamiento'
import { buscarPersona, escribirId, traerCaso } from '../src/practica/personas'
import { REFRANES_EN_PRACTICA } from '../src/practica/refranes'
import { RESTA } from '../src/practica/resta'
import { compararReto, type HojaConTotales, type RegistroEnVivo } from '../src/practica/reto'
import { SEMANTICAS } from '../src/practica/semanticas'
import { SENALAMIENTO } from '../src/practica/senalamiento'
import { STROOP_A } from '../src/practica/stroop-a'
import { STROOP_B } from '../src/practica/stroop-b'
import { SUMA } from '../src/practica/suma'
import type { DatosDelCaso } from '../src/practica/tipos'
import { VISOESPACIAL } from '../src/practica/visoespacial'
import { acertar, medir, perfectoDeCartas, perfectoDeLaberintos } from './registros'

/** Con `PERSONAS=100 npm test` se inventan más, si se toca un generador. */
const NUMEROS = Array.from({ length: Number(process.env.PERSONAS ?? 3) }, (_, i) => i + 1)
const IDS = DATOS.grupos.map(({ id }) => id)
const SIN_TERMINAR = /undefined|NaN/

function comprobar<C extends DatosDelCaso, M, H extends HojaConTotales>(
  definicion: Definicion<C, M, H>,
) {
  const { subprueba, casos, guion, resumen, reto } = definicion
  describe(`${subprueba}: el registro perfecto no tiene diferencias`, () => {
    it.each(IDS.filter((id) => alcanceDe(subprueba, id) !== 'no'))('grupo %s', (id) => {
      for (const numero of NUMEROS) {
        const suya = escribirId(id, numero)
        const caso = traerCaso(subprueba, casos, suya)
        const { grupo, persona } = buscarPersona(suya)!
        expect(caso.persona).toBe(persona)
        const pasos = guion(caso)
        const { hoja } = pasos.at(-1)!.escena
        const momentos = reto.momentos(caso)
        const perfecto: RegistroEnVivo<H> = {
          hoja,
          decidido: acertar(momentos),
          medidas: medir(momentos),
        }
        expect(compararReto(definicion, caso, perfecto, 2).diferencias, suya).toEqual([])
        for (const { clave, valor } of reto.totales(caso, hoja)) {
          expect(hoja.totales[clave], `${suya} ${clave}`).toBe(valor)
        }
        expect(JSON.stringify(pasos), suya).not.toMatch(SIN_TERMINAR)
        const puntuaciones = puntuacionesDe(persona, resumen, hoja.totales)
        expect(puntuaciones.length).toBeGreaterThan(0)
        for (const { variable, valores } of puntuaciones) {
          expect(valores.length, `${suya} ${variable}`).toBeGreaterThan(0)
          for (const valor of valores) {
            if (seSumaTalCual(grupo, variable)) continue
            expect(codigoDe(grupo, variable, valor), `${suya} ${variable} ${valor}`).not.toBeNull()
          }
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
comprobar(STROOP_B)
comprobar(FLUIDEZ)
comprobar(JUEGO)
comprobar(REFRANES_EN_PRACTICA)
comprobar(HANOI)
comprobar(METAMEMORIA)
comprobar(VISOESPACIAL)

describe('laberintos y cartas: el registro perfecto no tiene diferencias', () => {
  it.each(IDS)('grupo %s', (id: IdGrupo) => {
    for (const numero of NUMEROS) {
      const suya = escribirId(id, numero)
      const deLaberintos = traerCaso('laberintos', CASOS_DE_LABERINTOS, suya)
      const registro = perfectoDeLaberintos(deLaberintos)
      expect(compararLaberintos(deLaberintos, registro, 2).diferencias, suya).toEqual([])
      expect(JSON.stringify(guionDeLaberintos(deLaberintos)), suya).not.toMatch(SIN_TERMINAR)

      const deCartas = traerCaso('cartas', CASOS_DE_CARTAS, suya)
      expect(compararCartas(deCartas, perfectoDeCartas(deCartas)).diferencias, suya).toEqual([])
      const guion = guionDeCartas(deCartas, elegidasPorDefecto(deCartas))
      expect(JSON.stringify(guion), suya).not.toMatch(SIN_TERMINAR)
    }
  })
})

it('ninguna persona inventada se llama como las de los ejemplos', () => {
  const escritos = new Set(
    Object.values(PRACTICAS).flatMap(({ casos }) => casos.map(({ persona }) => persona.nombre)),
  )
  const nombres = IDS.flatMap((id) =>
    Array.from({ length: 200 }, (_, i) => buscarPersona(escribirId(id, i + 1))!.persona.nombre),
  )
  expect(new Set(nombres).size).toBeGreaterThan(40)
  expect(nombres.filter((nombre) => escritos.has(nombre))).toEqual([])
})
