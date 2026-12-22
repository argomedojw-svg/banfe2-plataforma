/** Qué hacer con 0.5 exacto. El manual no lo dice: lo decide quien califica. */
export type CriterioMedio = 'sube' | 'baja'

/**
 * Regla del manual (cap. 4, «Cálculo de puntuaciones naturales»): por debajo de 0.5 baja y
 * por encima sube. Con 0.5 exacto y sin criterio devuelve `null`.
 *
 * La comparación exacta es segura: los .5 que salen de promediar enteros o de escribir un
 * decimal se representan sin error en binario.
 */
export function redondear(valor: number, medio: CriterioMedio | null): number | null {
  const entero = Math.floor(valor)
  const resto = valor - entero
  if (resto === 0.5) return medio === null ? null : medio === 'sube' ? entero + 1 : entero
  return resto < 0.5 ? entero : entero + 1
}
