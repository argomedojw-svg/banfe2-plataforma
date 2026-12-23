/** Lo escrito en una casilla de número. `null` si está vacía o no es un número. */
export function leerNumero(texto: string): number | null {
  const limpio = texto.trim().replace(',', '.').replace(/^−\s*/, '-')
  const valor = Number(limpio)
  return limpio === '' || Number.isNaN(valor) ? null : valor
}

/** El teclado numérico de un celular no siempre trae el signo menos. */
export const tecladoPara = (conSigno: boolean | undefined) => (conSigno ? 'text' : 'decimal')
