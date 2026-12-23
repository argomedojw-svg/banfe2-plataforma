/** Lo dicho o señalado en cada ensayo, en orden. «2-3»: lista o nivel 2, ensayo 3. */
export type Ensayos<T extends string = string> = Readonly<Record<string, readonly T[]>>

export const claveDe = (grupo: number, ensayo: number) => `${grupo}-${ensayo}`

export function leerClave(clave: string): [grupo: number, ensayo: number] {
  const [grupo, ensayo] = clave.split('-').map(Number)
  return [grupo!, ensayo!]
}

/** Los ensayos de un grupo, en orden. Uno sin anotar cuenta como vacío: no adelanta a los demás. */
export function ensayosDe({ ensayos }: { ensayos: Ensayos }, grupo: number): (readonly string[])[] {
  const anotados = Object.keys(ensayos).map(leerClave)
  const ultimo = Math.max(0, ...anotados.filter(([suyo]) => suyo === grupo).map(([, n]) => n))
  return Array.from({ length: ultimo }, (_, i) => ensayos[claveDe(grupo, i + 1)] ?? [])
}
