import { describe, expect, it } from 'vitest'
import { sembrar } from '../src/azar'
import { areasDe, puntuacionesDe } from '../src/contenido/areas'
import { nombrarDeQue } from '../src/contenido/deQue'
import { CON_FICHA, pantallaDe } from '../src/contenido/fichas'
import { subpruebaDeRegla } from '../src/contenido/reglas'
import { leccionDe } from '../src/contenido/teoria'
import type { Intento } from '../src/estudio'
import {
  calibrar,
  elegirPreguntas,
  misErrores,
  type RespuestaDada,
  type Seguridad,
} from '../src/estudio/preguntas'
import {
  calificarSerie,
  DATOS,
  REFRANES,
  puntosDeRefran,
  type Variable,
} from '../src/motor'
import { barajarOpciones, PREGUNTAS, preguntaDe } from '../src/practica/preguntas'
import { NO_LO_INDICA } from '../src/practica/guion'
import { PRACTICAS } from '../src/practica'
import { codigoDe } from '../src/practica/codigos'
import { paradasDe } from '../src/practica/repaso'

describe('el banco de preguntas', () => {
  it('cada una tiene una sola respuesta correcta, y todas explican por qué', () => {
    expect(PREGUNTAS.length).toBeGreaterThanOrEqual(60)
    for (const { id, opciones, pregunta } of PREGUNTAS) {
      expect(opciones.filter(({ correcta }) => correcta), id).toHaveLength(1)
      expect(opciones.length, id).toBeGreaterThanOrEqual(3)
      expect(new Set(opciones.map(({ texto }) => texto)).size, id).toBe(opciones.length)
      expect(pregunta, id).toMatch(/\?$/)
      expect(pregunta.length, id).toBeLessThan(130)
      for (const { texto, porque } of opciones) {
        expect(texto.length, `${id}: ${texto}`).toBeLessThan(75)
        expect(porque.length, `${id}: ${porque}`).toBeLessThan(170)
      }
    }
  })

  it('todas llevan a su pantalla, y sus reglas son de la subprueba y se pueden repetir', () => {
    for (const pregunta of PREGUNTAS) {
      const { id, de } = pregunta
      if ('regla' in pregunta) {
        const reglas = [pregunta.regla, ...pregunta.opciones.flatMap(({ regla }) => regla ?? [])]
        for (const regla of reglas) {
          expect(subpruebaDeRegla(regla), id).toBe(de)
          const { mesa } = PRACTICAS[subpruebaDeRegla(regla)]
          expect(mesa.regla === regla || paradasDe(regla).length > 0, `${id}: ${regla}`).toBe(true)
        }
      } else {
        expect(leccionDe(pregunta.pantalla), id).toBeDefined()
        expect(de).toBe('general')
      }
    }
  })

  it('hay al menos dos por subprueba', () => {
    for (const id of CON_FICHA) {
      expect(PREGUNTAS.filter(({ de }) => de === id).length, nombrarDeQue(id)).toBeGreaterThanOrEqual(2)
      expect(pantallaDe(id, 'calificacion')).toBeDefined()
    }
  })

  it('«El manual no lo indica» queda siempre al final', () => {
    const { opciones } = preguntaDe('general.medio-exacto')!
    for (let vez = 0; vez < 20; vez++) {
      expect(barajarOpciones(opciones).at(-1)!.texto).toBe(NO_LO_INDICA)
    }
  })
})

describe('lo que afirman las preguntas sale de las tablas y del motor', () => {
  it('áreas', () => {
    const areas = (id: (typeof CON_FICHA)[number]) => areasDe(id).map((area) => area.id)
    expect(areas('laberintos')).toEqual(['OM', 'DL'])
    expect(areas('hanoi')).toEqual(['DL'])
    expect(areas('juego')).toEqual(['OM'])
    expect(areas('metamemoria')).toEqual(['PFA'])
    expect(puntuacionesDe('juego')).toHaveLength(2)
    expect(puntuacionesDe('metamemoria')).toHaveLength(2)
  })

  it('el código 5 es lo mejor, también en los errores', () => {
    for (const grupo of DATOS.grupos) {
      const codigo = (variable: Variable, valor: number) => codigoDe(grupo, variable, valor)
      expect(codigo('laberintos_sin_salida', 0), grupo.id).toBe(5)
      expect(codigo('hanoi3_movimientos', 7), grupo.id).toBeGreaterThan(
        codigo('hanoi3_movimientos', 60)!,
      )
      if (grupo.id === '6-7') continue
      const listaUno = [1, 5].map((ensayo) => codigo('ordenamiento_1', ensayo)!)
      expect(listaUno[0], grupo.id).toBeGreaterThan(listaUno[1]!)
    }
    const adultos = DATOS.grupos.find(({ id }) => id === '16-30_esc10-24')!
    const directas = Object.values(adultos.sumandos).flatMap((una) => una.naturales_directas)
    expect(directas).toContain('stroopA_aciertos')
    expect(directas).toContain('visoespacial_secuencia_maxima')
    expect(directas).not.toContain('fluidez_aciertos')
  })

  it('cuentas', () => {
    expect(calificarSerie('resta40', [37, 34, 30, 27, 24])).toMatchObject({ aciertos: 4, errores: 1 })
    expect((20 + 30 + 40 + 50) / 4).toBe(35)
    expect((140 + 240) / 5).toBe(76)
    expect(Math.round((15 / 54) * 100)).toBe(28)
    expect(REFRANES).toHaveLength(5)
    expect(puntosDeRefran(2, 'b')).toBe(0)
  })
})

describe('mis errores y la calibración', () => {
  const sesion = (fecha: string, preguntas: Record<string, RespuestaDada>): Intento => ({
    id: fecha,
    subprueba: null,
    caso: null,
    nivel: 'preguntas',
    fecha,
    terminado: true,
    reglas: {},
    preguntas,
  })
  const dada = (bien: boolean, seguridad: Seguridad): RespuestaDada => ({ bien, seguridad })
  const ids = ['a', 'b', 'c', 'd', 'e', 'f']
  const intentos = [
    sesion('2026-12-02', { a: dada(true, 'segura'), c: dada(false, 'segura') }),
    sesion('2026-12-01', { a: dada(false, 'segura'), b: dada(false, 'dudando') }),
  ]

  it('un error sale al acertarlo; primero los que se dieron por seguros', () => {
    expect(misErrores(ids, intentos)).toEqual(['c', 'b'])
  })

  it('cada tanda mezcla errores con preguntas nuevas, y las acertadas quedan para el final', () => {
    const azar = sembrar('una semilla')
    const cuatro = elegirPreguntas(ids, intentos, 4, azar)
    expect(cuatro).toHaveLength(4)
    expect(cuatro).toEqual(expect.arrayContaining(['b', 'c']))
    expect(cuatro).not.toContain('a')
    expect(elegirPreguntas(ids, intentos, 10, azar).sort()).toEqual(ids)
  })

  it('el veredicto necesita varias respuestas', () => {
    const varias = (cuantas: number, bien: number, seguridad: Seguridad) =>
      Array.from({ length: cuantas }, (_, i) => dada(i < bien, seguridad))
    expect(calibrar(varias(4, 0, 'segura')).veredicto).toBe('pocas')
    expect(calibrar(varias(5, 3, 'segura')).veredicto).toBe('exceso')
    expect(calibrar(varias(5, 4, 'adivinando')).veredicto).toBe('falta')
    expect(calibrar(varias(15, 14, 'segura')).veredicto).toBe('ajustada')
    expect(calibrar(varias(5, 3, 'segura')).por.segura).toEqual({ total: 5, bien: 3 })
  })
})
