/** Lo escrito en una casilla de número. `null` si está vacía o no es un número. */
export function leerNumero(texto: string): number | null {
  const limpio = texto.trim().replace(',', '.')
  const valor = Number(limpio)
  return limpio === '' || Number.isNaN(valor) || valor < 0 ? null : valor
}
