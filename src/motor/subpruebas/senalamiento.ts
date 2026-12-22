/** Lámina 1 (MP100-4): 25 figuras en cinco filas, de izquierda a derecha y de arriba abajo. */
export const LAMINA_1 = [
  ['ardilla', 'avión', 'bicicleta', 'pluma', 'caballo'],
  ['calceta', 'casa', 'cepillo', 'cinturón', 'foco'],
  ['guitarra', 'hacha', 'hormiga', 'mano', 'manzana'],
  ['martillo', 'mesa', 'pantalón', 'pez', 'plátano'],
  ['chamarra', 'gato', 'jarra', 'coche', 'estufa'],
] as const

export type Figura = (typeof LAMINA_1)[number][number]

/** Hasta este señalamiento, incluido, una figura contigua a la anterior no es acierto. */
const SENALAMIENTOS_SIN_CONTIGUAS = 12

export interface Senalamiento {
  /** Número que se anota junto a la figura. */
  orden: number
  figura: Figura
  tipo: 'acierto' | 'contigua' | 'perseveración'
  /** Junto a la anterior, también en diagonal. Desde el 13.º puede ser acierto. */
  juntoALaAnterior: boolean
}

export interface CalificacionSenalamiento {
  senalamientos: Senalamiento[]
  aciertos: number
  perseveraciones: number
  omisiones: number
}

function posicion(figura: Figura): [fila: number, columna: number] {
  const fila = LAMINA_1.findIndex((figuras) => (figuras as readonly Figura[]).includes(figura))
  const columna = (LAMINA_1[fila] as readonly Figura[] | undefined)?.indexOf(figura) ?? -1
  return [fila, columna]
}

export function sonContiguas(una: Figura, otra: Figura): boolean {
  const [filaA, columnaA] = posicion(una)
  const [filaB, columnaB] = posicion(otra)
  return una !== otra && Math.abs(filaA - filaB) <= 1 && Math.abs(columnaA - columnaB) <= 1
}

/**
 * Califica el orden en que se señalaron las figuras (cap. 4, «Señalamiento autodirigido»).
 *
 * El texto excluye de los aciertos las figuras «perseveradas», pero el ejemplo del manual
 * cuenta la primera vez de cada una: da 13 aciertos, no 11. Aquí manda el ejemplo.
 */
export function calificarSenalamiento(orden: readonly Figura[]): CalificacionSenalamiento {
  const vistas = new Set<Figura>()
  const senalamientos = orden.map((figura, i): Senalamiento => {
    const anterior = orden[i - 1]
    const juntoALaAnterior = anterior !== undefined && sonContiguas(anterior, figura)
    const repetida = vistas.has(figura)
    vistas.add(figura)
    const cuentaContigua = i + 1 > SENALAMIENTOS_SIN_CONTIGUAS
    const tipo = repetida
      ? 'perseveración'
      : juntoALaAnterior && !cuentaContigua
        ? 'contigua'
        : 'acierto'
    return { orden: i + 1, figura, tipo, juntoALaAnterior }
  })
  const contar = (tipo: Senalamiento['tipo']) =>
    senalamientos.filter((senalamiento) => senalamiento.tipo === tipo).length
  return {
    senalamientos,
    aciertos: contar('acierto'),
    perseveraciones: contar('perseveración'),
    omisiones: LAMINA_1.flat().length - vistas.size,
  }
}
