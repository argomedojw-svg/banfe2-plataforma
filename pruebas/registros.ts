import { calificarLaberintos, redondear, type ClaseDeError } from '../src/motor'
import type { CasoDeCartas } from '../src/practica/cartas/casos'
import {
  contarHoja,
  type RegistroDelReto as RegistroDeCartas,
} from '../src/practica/cartas/comparar'
import { pieDe } from '../src/practica/cartas/guion'
import { marcasDe } from '../src/practica/cartas/marcas'
import { filaDe, limiteDe, type CasoDeLaberintos } from '../src/practica/laberintos/casos'
import type {
  FilaDelReto as FilaDeLaberintos,
  RegistroDelReto as RegistroDeLaberintos,
} from '../src/practica/laberintos/comparar'
import type { Medida, Momento, RegistroEnVivo } from '../src/practica/reto'

/** La respuesta correcta de cada decisión del reto. */
export const acertar = (momentos: readonly Momento[]): RegistroEnVivo<unknown>['decidido'] =>
  Object.fromEntries(
    momentos.flatMap((momento, i) => {
      if (momento.tipo !== 'decision') return []
      return [[i, momento.pregunta.opciones.find(({ correcta }) => correcta)!.texto]]
    }),
  )

/** Medir hasta que la persona termina, o detenerla justo en el límite. */
export const medir = (momentos: readonly Momento[]): Record<number, Medida> =>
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

export function perfectoDeCartas(uno: CasoDeCartas): RegistroDeCartas {
  const filas = uno.jugadas.map(({ letras, criterio, abreSerie }) =>
    marcasDe(letras, criterio, abreSerie),
  )
  const clases = Object.fromEntries(
    uno.jugadas.flatMap(({ numero, clases: unas }) =>
      unas[0] ? [[numero, unas[0].clase] as const] : [],
    ),
  ) as Record<number, ClaseDeError>
  const registro = { filas, clases, pie: pieDe(uno, {}) }
  return { ...registro, pie: { ...contarHoja(registro), tiempo: uno.segundos } }
}

export function perfectoDeLaberintos(uno: CasoDeLaberintos): RegistroDeLaberintos {
  const filas = Object.fromEntries(
    uno.recorridos.map((recorrido) => {
      const { segundos, ...errores } = filaDe(recorrido)
      const fila: FilaDeLaberintos = {
        ...errores,
        tiempo: segundos,
        cronometro: segundos,
        suspendido: segundos === null ? limiteDe(uno) : null,
      }
      return [recorrido.laberinto, fila]
    }),
  ) as RegistroDeLaberintos['filas']
  const clave = calificarLaberintos(uno.recorridos.map((recorrido) => filaDe(recorrido)))!
  return {
    filas,
    atraviesa: clave.atravesar,
    sinSalida: clave.sinSalida,
    promedio: clave.tiempo,
    redondeo: redondear(clave.tiempo, null) ?? 'medio',
  }
}
