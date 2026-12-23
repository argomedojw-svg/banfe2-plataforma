/** Una lista del protocolo: sus palabras en el orden en que se leen. */
export type ListaDePalabras = readonly string[]

export type NumeroDeLista = 1 | 2 | 3

export const LISTAS: Record<NumeroDeLista, ListaDePalabras> = {
  1: ['Eco', 'Árbol', 'Oso', 'Uva', 'Imán'],
  2: ['Goma', 'Casa', 'Beso', 'Faro', 'Joya', 'Dedo'],
  3: ['Carro', 'Bata', 'Feo', 'Dado', 'Gota', 'Ajo', 'Edad'],
}

export const ENSAYOS_POR_LISTA = 5

export interface PalabraDicha {
  palabra: string
  tipo: 'de la lista' | 'intrusión' | 'perseveración'
  /** Empieza por una letra anterior a la de la palabra de la lista que dijo antes. */
  desordenada: boolean
}

export interface CalificacionDeLista {
  ensayos: { palabras: PalabraDicha[]; lograda: boolean }[]
  /** Ensayo en que la logró, o 0 si no la logró. Es la puntuación natural. */
  ensayo: number
  erroresDeOrden: number
  perseveraciones: number
  intrusiones: number
}

const alfabeto = new Intl.Collator('es', { sensitivity: 'base' })

export function ordenar(lista: ListaDePalabras): string[] {
  return [...lista].sort(alfabeto.compare)
}

const inicial = (palabra: string) => palabra.charAt(0)

/**
 * Califica los ensayos de una lista (cap. 4, «Ordenamiento alfabético de palabras»). Un ensayo
 * vacío es el que se deja en blanco cuando la persona pide que se le repitan las palabras.
 *
 * El orden se mira entre palabras de la lista, sin contar intrusiones ni repeticiones: el manual
 * no dice qué hacer con ellas.
 */
export function calificarLista(
  lista: ListaDePalabras,
  ensayos: readonly (readonly string[])[],
): CalificacionDeLista {
  const correcta = ordenar(lista)
  const intrusas = new Set<string>()
  const calificados = ensayos.map((dichas) => {
    const enEsteEnsayo = new Set<string>()
    const deAntes = new Set(intrusas)
    let anterior: string | null = null
    const palabras = dichas.map((palabra): PalabraDicha => {
      const esDeLaLista = lista.includes(palabra)
      const repetida = enEsteEnsayo.has(palabra) || deAntes.has(palabra)
      enEsteEnsayo.add(palabra)
      if (!esDeLaLista) intrusas.add(palabra)
      if (repetida) return { palabra, tipo: 'perseveración', desordenada: false }
      if (!esDeLaLista) return { palabra, tipo: 'intrusión', desordenada: false }
      const desordenada =
        anterior !== null && alfabeto.compare(inicial(palabra), inicial(anterior)) < 0
      anterior = palabra
      return { palabra, tipo: 'de la lista', desordenada }
    })
    const lograda =
      dichas.length === correcta.length && dichas.every((palabra, i) => palabra === correcta[i])
    return { palabras, lograda }
  })
  const todas = calificados.flatMap(({ palabras }) => palabras)
  return {
    ensayos: calificados,
    ensayo: calificados.findIndex(({ lograda }) => lograda) + 1,
    erroresDeOrden: todas.filter(({ desordenada }) => desordenada).length,
    perseveraciones: todas.filter(({ tipo }) => tipo === 'perseveración').length,
    intrusiones: todas.filter(({ tipo }) => tipo === 'intrusión').length,
  }
}
