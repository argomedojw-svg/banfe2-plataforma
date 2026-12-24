/** Barajar, elegir y sortear. Con `sembrar`, la misma semilla da siempre lo mismo. */
export type Azar = () => number

/** De un texto a un número de 32 bits (FNV-1a). */
function aNumero(texto: string): number {
  let numero = 0x811c9dc5
  for (const letra of texto) numero = Math.imul(numero ^ letra.codePointAt(0)!, 0x01000193)
  return numero >>> 0
}

/** Generador mulberry32: corto, y de sobra para inventar personas de práctica. */
export function sembrar(semilla: string): Azar {
  let estado = aNumero(semilla)
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0
    let t = estado
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Baraja sin tocar la lista. */
export function barajar<T>(lista: readonly T[], azar: Azar = Math.random): T[] {
  const mezcla = [...lista]
  for (let i = mezcla.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1))
    ;[mezcla[i], mezcla[j]] = [mezcla[j]!, mezcla[i]!]
  }
  return mezcla
}

/** Un entero entre dos, los dos incluidos. */
export const entre = (azar: Azar, minimo: number, maximo: number): number =>
  minimo + Math.floor(azar() * (maximo - minimo + 1))

export const elegir = <T>(azar: Azar, lista: readonly T[]): T =>
  lista[Math.floor(azar() * lista.length)]!

export const suerte = (azar: Azar, probabilidad: number): boolean => azar() < probabilidad

/** Alrededor de cero, casi siempre entre −2 y 2. */
export const desvio = (azar: Azar): number => (azar() + azar() + azar() - 1.5) * 2
