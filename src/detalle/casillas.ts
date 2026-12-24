/** Cambia una casilla. Con `null` queda sin anotar. */
export function conCasilla<C extends object, K extends keyof C>(
  casillas: C,
  clave: K,
  valor: NonNullable<C[K]> | null,
): C {
  const { [clave]: _, ...resto } = casillas
  return (valor === null ? resto : { ...resto, [clave]: valor }) as C
}
