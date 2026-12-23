/**
 * Las 30 figuras de la lámina 3, por filas. El manual no las nombra todas: a la primera de la
 * cuarta fila la llama «ballena» en su ejemplo.
 */
export const LAMINA_3 = [
  ['hormiga', 'avestruz', 'perico', 'lagartija', 'burro'],
  ['caballo', 'cangrejo', 'cerdo', 'pez', 'mosca'],
  ['león', 'pájaro', 'araña', 'búho', 'tortuga'],
  ['ballena', 'caballito de mar', 'víbora', 'pato', 'jirafa'],
  ['cocodrilo', 'gato', 'tiburón', 'rinoceronte', 'venado'],
  ['pulpo', 'águila', 'alacrán', 'gallina', 'camarón'],
] as const

export type Animal = (typeof LAMINA_3)[number][number]

export type TipoDeCategoria = 'concreta' | 'funcional' | 'abstracta'

export const TIPOS_DE_CATEGORIA: readonly TipoDeCategoria[] = ['concreta', 'funcional', 'abstracta']

/** Puntos que da cada categoría según su tipo (cap. 4, «Clasificaciones semánticas»). */
export const PUNTOS_POR_TIPO: Record<TipoDeCategoria, number> = {
  concreta: 1,
  funcional: 2,
  abstracta: 3,
}

/** Cinco minutos, con cualquier edad. */
export const LIMITE_DE_SEMANTICAS = 300

/** Las columnas que trae el protocolo: 12 × 3 puntos son los 36 del máximo. */
export const GRUPOS_POR_HOJA = 12

/** Con menos figuras, la categoría no se toma en cuenta. */
export const FIGURAS_MINIMAS = 2

/** Una columna del protocolo, ya revisada por quien evalúa. */
export interface GrupoSemantico {
  /** `null`: no se le ha dado ningún tipo. */
  tipo: TipoDeCategoria | null
  /** Solo las figuras que corresponden a la categoría. */
  animales: readonly string[]
  /** Lugar en la hoja del grupo cuya categoría repite. `null` si es nueva. */
  repite: number | null
}

export interface CategoriaSemantica {
  tipo: TipoDeCategoria | null
  /** Los grupos que la forman, por su lugar: más de uno si la repitió. */
  grupos: readonly number[]
  animales: readonly string[]
  cuenta: boolean
}

export interface CalificacionSemantica {
  categorias: CategoriaSemantica[]
  porTipo: Record<TipoDeCategoria, { cuantas: number; promedio: number }>
  total: number
  promedio: number
  puntuacion: number
}

const promediar = (categorias: readonly CategoriaSemantica[]) =>
  categorias.length === 0
    ? 0
    : categorias.reduce((suma, { animales }) => suma + animales.length, 0) / categorias.length

/**
 * Califica los grupos de una persona. Primero se juntan las categorías repetidas y después se
 * descartan las que se quedan con menos de dos figuras: el manual da las dos reglas sin decir el
 * orden, y al revés se perderían los animales de un grupo repetido de una sola figura.
 *
 * Una figura mencionada dos veces en la misma categoría cuenta una vez.
 */
export function calificarSemanticas(grupos: readonly GrupoSemantico[]): CalificacionSemantica {
  const origenDe = (i: number): number => {
    const repite = grupos[i]?.repite ?? null
    // Solo se puede repetir algo anterior: así una cadena siempre termina.
    return repite === null || repite >= i || repite < 0 ? i : origenDe(repite)
  }
  const categorias = grupos.flatMap((grupo, i): CategoriaSemantica[] => {
    if (origenDe(i) !== i) return []
    const suyos = grupos.flatMap((_, j) => (origenDe(j) === i ? [j] : []))
    const animales = [...new Set(suyos.flatMap((j) => grupos[j]!.animales))]
    const cuenta = grupo.tipo !== null && animales.length >= FIGURAS_MINIMAS
    return [{ tipo: grupo.tipo, grupos: suyos, animales, cuenta }]
  })
  const validas = categorias.filter(({ cuenta }) => cuenta)
  const de = (tipo: TipoDeCategoria) => validas.filter((una) => una.tipo === tipo)
  const contar = (tipo: TipoDeCategoria) => ({
    cuantas: de(tipo).length,
    promedio: promediar(de(tipo)),
  })
  return {
    categorias,
    porTipo: {
      concreta: contar('concreta'),
      funcional: contar('funcional'),
      abstracta: contar('abstracta'),
    },
    total: validas.length,
    promedio: promediar(validas),
    puntuacion: validas.reduce((suma, { tipo }) => suma + PUNTOS_POR_TIPO[tipo!], 0),
  }
}
