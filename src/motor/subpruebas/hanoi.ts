/** De izquierda a derecha para la persona. El capítulo 2 los llama así. */
export type Poste = 'A' | 'B' | 'C'

export const POSTES: readonly Poste[] = ['A', 'B', 'C']

/** Un disco también puede quedarse en la mano, y entonces incumple la tercera regla. */
export type Lugar = Poste | 'mano'

export type DiscosDeHanoi = 3 | 4

/** Con cuatro discos, desde esta edad (cap. 4, «Torre de Hanoi»). */
export const EDAD_DE_CUATRO_DISCOS = 10

/** Los discos de cada sitio, de abajo arriba. El 1 es el más pequeño. */
export type Torres = Readonly<Record<Lugar, readonly number[]>>

export interface MovimientoDeHanoi {
  de: Lugar
  a: Lugar
  /** Cuántos discos lleva a la vez. */
  discos: number
}

export interface MovimientoHecho extends MovimientoDeHanoi {
  /** Mueve más de un disco a la vez. */
  tipo1: boolean
  /** Deja un disco encima de otro más pequeño. */
  tipo2: boolean
  /** Mueve uno mientras tiene otro en la mano: el manual lo prohíbe, pero no dice de qué tipo es. */
  conOtroEnLaMano: boolean
  /** Si suma: levantar un disco sin dejarlo todavía no es un movimiento. */
  cuenta: boolean
  quedan: Torres
}

export function torreInicial(discos: DiscosDeHanoi): Torres {
  return { A: Array.from({ length: discos }, (_, i) => discos - i), B: [], C: [], mano: [] }
}

/** Con tres discos, 7. Con cuatro, 15: el manual y el protocolo imprimen 14. */
export function minimoDeHanoi(discos: DiscosDeHanoi): number {
  return 2 ** discos - 1
}

export function moverDiscos(torres: Torres, movimiento: MovimientoDeHanoi): MovimientoHecho {
  const { de, a, discos } = movimiento
  const llevados = torres[de].slice(-discos)
  if (de === a || discos < 1 || llevados.length < discos) {
    throw new RangeError(`No se pueden llevar ${discos} discos de ${de} a ${a}`)
  }
  const debajo = torres[a].at(-1)
  return {
    ...movimiento,
    tipo1: discos > 1,
    tipo2: a !== 'mano' && debajo !== undefined && llevados[0]! > debajo,
    conOtroEnLaMano: de !== 'mano' && torres.mano.length > 0,
    cuenta: a !== 'mano',
    quedan: { ...torres, [de]: torres[de].slice(0, -discos), [a]: [...torres[a], ...llevados] },
  }
}

export interface CalificacionHanoi {
  hechos: MovimientoHecho[]
  movimientos: number
  tipo1: number
  tipo2: number
  conOtroEnLaMano: number
  /** Si la torre quedó en el poste opuesto, en su orden. */
  completa: boolean
}

/** Sigue una tarea movimiento a movimiento (cap. 4, «Torre de Hanoi»). */
export function calificarHanoi(
  discos: DiscosDeHanoi,
  movimientos: readonly MovimientoDeHanoi[],
): CalificacionHanoi {
  const inicio = torreInicial(discos)
  const hechos: MovimientoHecho[] = []
  for (const movimiento of movimientos) {
    hechos.push(moverDiscos(hechos.at(-1)?.quedan ?? inicio, movimiento))
  }
  const cuantos = (regla: 'tipo1' | 'tipo2' | 'conOtroEnLaMano' | 'cuenta') =>
    hechos.filter((hecho) => hecho[regla]).length
  return {
    hechos,
    movimientos: cuantos('cuenta'),
    tipo1: cuantos('tipo1'),
    tipo2: cuantos('tipo2'),
    conOtroEnLaMano: cuantos('conOtroEnLaMano'),
    completa: String(hechos.at(-1)?.quedan.C) === String(inicio.A),
  }
}
