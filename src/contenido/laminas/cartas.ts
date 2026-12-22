import { CARTAS_BASE, type Carta, type Color, type Forma } from '../../motor'

/** Medidas de la tarjeta original (MP100-6), en píxeles. */
export const LIENZO = { ancho: 600, alto: 840 } as const

/** Las tintas del original: no cambian con el tema, porque el color es un criterio. */
const TINTAS: Record<Color, string> = {
  azul: '#306594',
  café: '#562e1e',
  celeste: '#a6e1ee',
  naranja: '#f55a0f',
}

/** Cada figura, centrada en 0,0, y la distancia del centro de la tarjeta a cada figura. */
const FIGURAS: Record<Forma, { puntos: string; dx: number; dy: number }> = {
  cuadrado: { puntos: '-77,-77 77,-77 77,77 -77,77', dx: 119, dy: 144 },
  octágono: {
    puntos: '-37,-88 37,-88 88,-37 88,37 37,88 -37,88 -88,37 -88,-37',
    dx: 119,
    dy: 144,
  },
  rombo: { puntos: '0,-110 64,0 0,110 -64,0', dx: 100, dy: 162 },
  trapecio: { puntos: '-46,-97 46,-97 92,97 -92,97', dx: 123, dy: 150 },
}

/** Dónde va cada figura según cuántas haya: `[columna, fila]`. */
const LUGARES: Record<number, readonly (readonly [number, number])[]> = {
  1: [[0, 0]],
  2: [[-1, 0], [1, 0]],
  3: [[0, -1], [-1, 1], [1, 1]],
  4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
}

export interface DibujoDeCarta {
  tinta: string
  puntos: string
  /** Centro de cada figura. */
  centros: { x: number; y: number }[]
}

export function dibujarCarta({ numero, forma, color }: Carta): DibujoDeCarta {
  const { puntos, dx, dy } = FIGURAS[forma]
  return {
    tinta: TINTAS[color],
    puntos,
    centros: (LUGARES[numero] ?? []).map(([columna, fila]) => ({
      x: LIENZO.ancho / 2 + columna * dx,
      y: LIENZO.alto / 2 + fila * dy,
    })),
  }
}

const PLURAL_DE_FORMA: Record<Forma, string> = {
  cuadrado: 'cuadrados',
  octágono: 'octágonos',
  rombo: 'rombos',
  trapecio: 'trapecios',
}

const PLURAL_DE_COLOR: Record<Color, string> = {
  azul: 'azules',
  café: 'café',
  celeste: 'celestes',
  naranja: 'naranja',
}

/** «1 cuadrado azul», «3 rombos café». */
export function nombrarCarta({ numero, forma, color }: Carta): string {
  return numero === 1
    ? `1 ${forma} ${color}`
    : `${numero} ${PLURAL_DE_FORMA[forma]} ${PLURAL_DE_COLOR[color]}`
}

const SEPARACION = 60

/**
 * La lámina 2 como archivo SVG. `lamina-2.svg` se genera con esto y una prueba comprueba que
 * sigue igual: así la lámina y las cartas de la mesa salen del mismo dibujo.
 */
export function escribirLamina2(): string {
  const { ancho, alto } = LIENZO
  const total = 4 * ancho + 5 * SEPARACION
  const cartas = CARTAS_BASE.map((carta, i) => {
    const { tinta, puntos, centros } = dibujarCarta(carta)
    const figuras = centros
      .map(({ x, y }) => `<polygon points="${puntos}" transform="translate(${x} ${y})"/>`)
      .join('')
    return [
      `  <g transform="translate(${SEPARACION + i * (ancho + SEPARACION)} ${SEPARACION})">`,
      `    <rect width="${ancho}" height="${alto}" fill="#fff"/>`,
      `    <rect x="13" y="13" width="${ancho - 26}" height="${alto - 26}" fill="none" stroke="#141414" stroke-width="4"/>`,
      `    <g fill="${tinta}" stroke="#141414" stroke-width="4">${figuras}</g>`,
      '  </g>',
    ].join('\n')
  })
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${alto + 2 * SEPARACION}">`,
    `  <rect width="${total}" height="${alto + 2 * SEPARACION}" fill="#e4e8ea"/>`,
    ...cartas,
    '</svg>',
    '',
  ].join('\n')
}
