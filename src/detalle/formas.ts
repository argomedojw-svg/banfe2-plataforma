/**
 * Piezas para describir una hoja. De la misma descripción salen su tipo y la comprobación de lo que
 * llega de un archivo: así no pueden decir cosas distintas.
 */
export type Forma<T> = (dato: unknown) => T

export type DeForma<F> = F extends Forma<infer T> ? T : never

export function exigir(condicion: boolean): asserts condicion {
  if (!condicion) throw new TypeError('hay un dato que no se entiende')
}

export function esObjeto(dato: unknown): dato is Record<string, unknown> {
  return typeof dato === 'object' && dato !== null && !Array.isArray(dato)
}

export const siONo: Forma<boolean> = (dato) => {
  exigir(typeof dato === 'boolean')
  return dato
}

export function entero(maximo: number): Forma<number> {
  return (dato) => {
    exigir(typeof dato === 'number' && Number.isInteger(dato) && dato >= 0 && dato <= maximo)
    return dato
  }
}

/** Un tiempo: más de cero, con decimales si los tiene. */
export const segundos: Forma<number> = (dato) => {
  exigir(typeof dato === 'number' && Number.isFinite(dato) && dato > 0)
  return dato
}

export function texto(largo: number): Forma<string> {
  return (dato) => {
    exigir(typeof dato === 'string' && dato.length <= largo)
    return dato
  }
}

export function unoDe<const T extends string | number>(valores: readonly T[]): Forma<T> {
  return (dato) => {
    const valor = valores.find((uno) => uno === dato)
    exigir(valor !== undefined)
    return valor
  }
}

export function oNada<T>(forma: Forma<T>): Forma<T | null> {
  return (dato) => (dato === null ? null : forma(dato))
}

export function lista<T>(forma: Forma<T>, maximo: number, minimo = 0): Forma<readonly T[]> {
  return (dato) => {
    exigir(Array.isArray(dato) && dato.length <= maximo && dato.length >= minimo)
    return dato.map((uno: unknown) => forma(uno))
  }
}

/** Con las claves escritas una a una se sabe cuáles hay; con una lista calculada, no. */
type Casillas<K extends string | number, T> = string extends K
  ? Readonly<Record<string, T>>
  : number extends K
    ? Readonly<Record<number, T>>
    : { readonly [C in K]?: T }

/** Una casilla por clave. La que no está es la que sigue sin anotar. */
export function casillas<const K extends string | number, T>(
  claves: readonly K[],
  forma: Forma<T>,
): Forma<Casillas<K, T>> {
  return (dato) => {
    exigir(esObjeto(dato))
    const leidas = Object.entries(dato).map(([clave, valor]) => {
      exigir(claves.some((una) => String(una) === clave))
      return [clave, forma(valor)]
    })
    return Object.fromEntries(leidas) as Casillas<K, T>
  }
}

/** Cambia una casilla. Con `null` queda sin anotar. */
export function conCasilla<C extends object, K extends keyof C>(
  casillas: C,
  clave: K,
  valor: NonNullable<C[K]> | null,
): C {
  const { [clave]: _, ...resto } = casillas
  return (valor === null ? resto : { ...resto, [clave]: valor }) as C
}

export function ficha<const C extends Record<string, Forma<unknown>>>(
  campos: C,
): Forma<{ readonly [N in keyof C]: DeForma<C[N]> }> {
  return (dato) => {
    exigir(esObjeto(dato))
    const leidos = Object.entries(campos).map(([nombre, forma]) => [nombre, forma(dato[nombre])])
    return Object.fromEntries(leidos) as { readonly [N in keyof C]: DeForma<C[N]> }
  }
}
