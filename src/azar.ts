/** Barajar, elegir y sortear. Con `sembrar`, la misma semilla da siempre lo mismo. */
export type Azar = () => number

/** Generador mulberry32: corto, y de sobra para inventar personas de práctica. */
export function sembrar(semilla: number): Azar {
  let estado = semilla >>> 0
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
