export type TipoDePalabra = 'de la lista' | 'intrusión' | 'perseveración'

/**
 * Clasifica lo que se dijo en cada ensayo de una lista. Es perseveración repetir una palabra en el
 * mismo ensayo y también que vuelva en otro una intrusión: solo la primera vez es intrusión. El
 * manual da la misma regla en «Ordenamiento alfabético de palabras» y en «Metamemoria».
 */
export function clasificarPalabras(
  lista: readonly string[],
  ensayos: readonly (readonly string[])[],
): TipoDePalabra[][] {
  const intrusas = new Set<string>()
  return ensayos.map((dichas) => {
    const enEsteEnsayo = new Set<string>()
    return dichas.map((palabra) => {
      const repetida = enEsteEnsayo.has(palabra) || intrusas.has(palabra)
      enEsteEnsayo.add(palabra)
      if (repetida) return 'perseveración'
      if (lista.includes(palabra)) return 'de la lista'
      intrusas.add(palabra)
      return 'intrusión'
    })
  })
}
