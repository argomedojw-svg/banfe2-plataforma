import { LAMINA_1, type Figura } from '../motor'
import { conMayuscula, enumerar } from '../ui/textos'

/** Lo que se ve en la mesa cuando se señala sobre la lámina 1. */
export interface MesaDeLamina1 {
  /** La figura que se señala ahora mismo. */
  dedo: Figura | null
  /** Todo lo señalado en este paso, numerado sobre la lámina. */
  camino: readonly Figura[]
  /** En el reto, lo que se ha visto señalar hasta ahora. No se dibuja: hay que recordarlo. */
  visto: readonly Figura[]
  de: 'persona' | 'evaluador'
  /** Lo que dice en voz alta. */
  voz: string | null
}

export const LAMINA_QUIETA: MesaDeLamina1 = {
  dedo: null,
  camino: [],
  visto: [],
  de: 'persona',
  voz: null,
}

const FEMENINAS: ReadonlySet<Figura> = new Set([
  'ardilla', 'bicicleta', 'pluma', 'calceta', 'casa', 'guitarra', 'hormiga', 'mano', 'manzana',
  'mesa', 'chamarra', 'jarra', 'estufa',
])

/** «la ardilla», «el hacha» */
export const conArticulo = (figura: Figura): string =>
  `${FEMENINAS.has(figura) ? 'la' : 'el'} ${figura}`

/** «del avión», «a la mesa» */
export function conPreposicion(preposicion: 'a' | 'de', figura: Figura): string {
  if (FEMENINAS.has(figura)) return `${preposicion} la ${figura}`
  return `${preposicion === 'a' ? 'al' : 'del'} ${figura}`
}

export const enumerarFiguras = (figuras: readonly Figura[]): string =>
  enumerar(figuras.map(conArticulo))

const TODAS: readonly Figura[] = LAMINA_1.flat()

function posicion(figura: Figura): [fila: number, columna: number] {
  const lugar = TODAS.indexOf(figura)
  return [Math.floor(lugar / 5), lugar % 5]
}

/** «El pantalón está al lado de la mesa», de dos figuras que se tocan. */
export function decirComoSeTocan(una: Figura, otra: Figura): string {
  const [filaA, columnaA] = posicion(una)
  const [filaB, columnaB] = posicion(otra)
  const sujeto = conMayuscula(conArticulo(una))
  if (filaA !== filaB && columnaA !== columnaB) return `${sujeto} está en diagonal con ${conArticulo(otra)}`
  const donde = filaA === filaB ? 'al lado' : filaA < filaB ? 'justo encima' : 'justo debajo'
  return `${sujeto} está ${donde} ${conPreposicion('de', otra)}`
}

export function estanEnDiagonal(una: Figura, otra: Figura): boolean {
  const [filaA, columnaA] = posicion(una)
  const [filaB, columnaB] = posicion(otra)
  return filaA !== filaB && columnaA !== columnaB
}

/** Lee «4 avión, 8 pluma»: en qué segundo señala cada figura. */
export function leerSenalamientos(texto: string): { figura: Figura; segundo: number }[] {
  return texto.split(',').map((trozo) => {
    const [segundo, nombre] = trozo.trim().split(' ')
    const figura = TODAS.find((una) => una === nombre)
    if (!figura) throw new Error(`«${nombre}» no está en la lámina 1`)
    return { figura, segundo: Number(segundo) }
  })
}
