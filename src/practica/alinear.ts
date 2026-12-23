export type Cambio =
  /** Está en los dos. */
  | { tipo: 'igual'; suya: number; correcta: number }
  /** En su sitio hay otra cosa. */
  | { tipo: 'cambia'; suya: number; correcta: number }
  /** No la anotó. */
  | { tipo: 'falta'; correcta: number }
  /** Anotó algo que no ocurrió. */
  | { tipo: 'sobra'; suya: number }

/**
 * Empareja dos secuencias con el menor número de cambios. Así, saltarse una respuesta es un
 * error y no una cadena de errores en todas las que siguen.
 */
export function alinear<T>(
  suyas: readonly T[],
  correctas: readonly T[],
  iguales: (suya: T, correcta: T) => boolean = Object.is,
): Cambio[] {
  const costes = Array.from({ length: suyas.length + 1 }, (_, i) =>
    Array.from({ length: correctas.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  )
  const coste = (i: number, j: number) => costes[i]?.[j] ?? Infinity
  const cambiar = (i: number, j: number) => (iguales(suyas[i - 1]!, correctas[j - 1]!) ? 0 : 1)
  for (let i = 1; i <= suyas.length; i++) {
    for (let j = 1; j <= correctas.length; j++) {
      costes[i]![j] = Math.min(
        coste(i - 1, j - 1) + cambiar(i, j),
        coste(i - 1, j) + 1,
        coste(i, j - 1) + 1,
      )
    }
  }
  const cambios: Cambio[] = []
  let [i, j] = [suyas.length, correctas.length]
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && coste(i, j) === coste(i - 1, j - 1) + cambiar(i, j)) {
      const tipo = cambiar(i, j) === 0 ? 'igual' : 'cambia'
      cambios.push({ tipo, suya: --i, correcta: --j })
    } else if (j > 0 && coste(i, j) === coste(i, j - 1) + 1) {
      cambios.push({ tipo: 'falta', correcta: --j })
    } else {
      cambios.push({ tipo: 'sobra', suya: --i })
    }
  }
  return cambios.reverse()
}
