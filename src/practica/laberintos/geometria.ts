import {
  CALLEJONES,
  LABERINTOS,
  type IdCallejon,
  type NumeroDeLaberinto,
  type Punto,
} from '../../contenido/laminas/laberintos'

const distancia = ([x1, y1]: Punto, [x2, y2]: Punto) => Math.hypot(x2 - x1, y2 - y1)

const mezclar = ([x1, y1]: Punto, [x2, y2]: Punto, parte: number): Punto => [
  x1 + (x2 - x1) * parte,
  y1 + (y2 - y1) * parte,
]

export function largo(puntos: readonly Punto[]): number {
  return puntos.slice(1).reduce((suma, punto, i) => suma + distancia(puntos[i]!, punto), 0)
}

/** Los tramos de una línea, con lo que se lleva recorrido al empezar cada uno. */
function* tramos(puntos: readonly Punto[]) {
  let recorrido = 0
  for (let i = 1; i < puntos.length; i += 1) {
    const [desde, hasta] = [puntos[i - 1]!, puntos[i]!]
    const mide = distancia(desde, hasta)
    yield { desde, hasta, mide, recorrido }
    recorrido += mide
  }
}

/** La línea hasta cierto avance: lo que se ve dibujado en ese momento. */
export function cortar(puntos: readonly Punto[], avance: number): Punto[] {
  const dibujados: Punto[] = puntos.slice(0, 1)
  for (const { desde, hasta, mide, recorrido } of tramos(puntos)) {
    if (recorrido + mide >= avance) {
      dibujados.push(mezclar(desde, hasta, mide === 0 ? 0 : (avance - recorrido) / mide))
      break
    }
    dibujados.push(hasta)
  }
  return dibujados
}

/** En qué avances cruza la línea alguna pared. */
export function cruces(puntos: readonly Punto[], laberinto: NumeroDeLaberinto): number[] {
  const { horizontales, verticales } = LABERINTOS[laberinto]
  const avances: number[] = []
  for (const { desde, hasta, mide, recorrido } of tramos(puntos)) {
    const cruzar = (eje: 0 | 1, [fija, a, b]: readonly [number, number, number]) => {
      const [antes, despues] = [desde[eje] - fija, hasta[eje] - fija]
      if (antes * despues >= 0) return
      const parte = antes / (antes - despues)
      const enLaPared = mezclar(desde, hasta, parte)[eje === 0 ? 1 : 0]
      if (enLaPared >= a && enLaPared <= b) avances.push(recorrido + mide * parte)
    }
    for (const pared of horizontales) cruzar(1, pared)
    for (const pared of verticales) cruzar(0, pared)
  }
  return avances
}

/** Distancia de un punto a la pared más cercana. */
export function separacion([x, y]: Punto, laberinto: NumeroDeLaberinto): number {
  const { horizontales, verticales } = LABERINTOS[laberinto]
  const fuera = (valor: number, desde: number, hasta: number) =>
    Math.max(desde - valor, valor - hasta, 0)
  return Math.min(
    ...horizontales.map(([fija, a, b]) => Math.hypot(fuera(x, a, b), y - fija)),
    ...verticales.map(([fija, a, b]) => Math.hypot(x - fija, fuera(y, a, b))),
  )
}

/** Medio pasillo: más lejos de la línea central, el punto está en otro camino. */
const MEDIO_PASILLO = 16

/**
 * Qué parte de un camino sin salida se recorrió, de 0 a 1. Se mide por la línea central, de la
 * entrada al fondo. Lectura derivada: el manual no dice cómo medirlo.
 */
export function parteRecorrida(puntos: readonly Punto[], id: IdCallejon): number {
  const { eje } = CALLEJONES[id]
  const total = largo(eje)
  let maximo = 0
  const paso = 3
  for (let avance = 0; avance <= largo(puntos); avance += paso) {
    const lapiz = cortar(puntos, avance).at(-1)!
    let cerca = { separacion: Infinity, avance: 0 }
    for (const { desde, hasta, mide, recorrido } of tramos(eje)) {
      const [dx, dy] = [hasta[0] - desde[0], hasta[1] - desde[1]]
      const parte = ((lapiz[0] - desde[0]) * dx + (lapiz[1] - desde[1]) * dy) / mide ** 2
      const dentro = Math.min(1, Math.max(0, parte))
      const separado = distancia(lapiz, mezclar(desde, hasta, dentro))
      if (separado < cerca.separacion) {
        cerca = { separacion: separado, avance: recorrido + mide * dentro }
      }
    }
    if (cerca.separacion < MEDIO_PASILLO) maximo = Math.max(maximo, cerca.avance / total)
  }
  return maximo
}
