/**
 * Un apartado se escribe como texto corriente, y así se puede reescribir sin aprender nada:
 * una línea en blanco separa los párrafos, «– » abre cada punto de una lista y la fuente va al
 * final, entre corchetes y en su propia línea.
 */
export type Parte = { readonly texto: string } | { readonly puntos: readonly string[] }

export interface Bloque {
  readonly partes: readonly Parte[]
  readonly fuente: string | null
}

const PUNTO = /^[–—-]\s+/
const FUENTE = /^\[(.+)\]$/

function leerBloque(texto: string): Bloque {
  const lineas = texto
    .split('\n')
    .map((linea) => linea.trim())
    .filter(Boolean)
  const fuente = FUENTE.exec(lineas.at(-1) ?? '')?.[1] ?? null
  const partes: ({ texto: string } | { puntos: string[] })[] = []
  for (const linea of fuente === null ? lineas : lineas.slice(0, -1)) {
    const ultima = partes.at(-1)
    if (!PUNTO.test(linea)) partes.push({ texto: linea })
    else if (ultima && 'puntos' in ultima) ultima.puntos.push(linea.replace(PUNTO, ''))
    else partes.push({ puntos: [linea.replace(PUNTO, '')] })
  }
  return { partes, fuente }
}

export const leerBloques = (texto: string): Bloque[] =>
  texto
    .trim()
    .split(/\n\s*\n/)
    .filter(Boolean)
    .map(leerBloque)
