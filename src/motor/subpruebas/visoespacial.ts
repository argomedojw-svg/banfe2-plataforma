import type { Figura } from './senalamiento'

export type NivelVisoespacial = 1 | 2 | 3 | 4

/** Las cuatro secuencias del protocolo, sobre la lámina 1. */
export const SECUENCIAS_VISOESPACIALES: Record<NivelVisoespacial, readonly Figura[]> = {
  1: ['casa', 'pantalón', 'martillo', 'cinturón'],
  2: ['mano', 'avión', 'mesa', 'calceta', 'manzana'],
  3: ['hormiga', 'guitarra', 'ardilla', 'foco', 'plátano', 'hacha'],
  4: ['foco', 'pez', 'pluma', 'casa', 'bicicleta', 'cinturón', 'calceta'],
}

export interface FiguraSenalada {
  figura: Figura
  tipo: 'en su lugar' | 'orden' | 'sustitución' | 'perseveración'
}

export interface EnsayoVisoespacial {
  nivel: NivelVisoespacial
  senaladas: readonly Figura[]
}

export interface CalificacionVisoespacial {
  ensayos: { nivel: NivelVisoespacial; figuras: FiguraSenalada[]; correcto: boolean }[]
  /** Nivel más alto reproducido sin fallos, de 0 a 4. */
  secuenciaMaxima: number
  erroresDeOrden: number
  sustituciones: number
  perseveraciones: number
}

/**
 * Clasifica cada figura que señala la persona. El número que se anota se compara con el impreso
 * delante de la figura: si no coinciden, es error de orden.
 */
export function calificarEnsayoVisoespacial(
  secuencia: readonly Figura[],
  senaladas: readonly Figura[],
): FiguraSenalada[] {
  return senaladas.map((figura, i) => {
    if (senaladas.indexOf(figura) < i) return { figura, tipo: 'perseveración' }
    if (!secuencia.includes(figura)) return { figura, tipo: 'sustitución' }
    return { figura, tipo: secuencia[i] === figura ? 'en su lugar' : 'orden' }
  })
}

/** Suma los errores de todos los ensayos y busca el nivel máximo (cap. 4, «Memoria de trabajo visoespacial»). */
export function calificarVisoespacial(
  ensayos: readonly EnsayoVisoespacial[],
): CalificacionVisoespacial {
  const calificados = ensayos.map(({ nivel, senaladas }) => {
    const secuencia = SECUENCIAS_VISOESPACIALES[nivel]
    return {
      nivel,
      figuras: calificarEnsayoVisoespacial(secuencia, senaladas),
      correcto:
        senaladas.length === secuencia.length && secuencia.every((una, i) => una === senaladas[i]),
    }
  })
  const contar = (tipo: FiguraSenalada['tipo']) =>
    calificados.flatMap(({ figuras }) => figuras).filter((una) => una.tipo === tipo).length
  return {
    ensayos: calificados,
    secuenciaMaxima: Math.max(0, ...calificados.flatMap((uno) => (uno.correcto ? [uno.nivel] : []))),
    erroresDeOrden: contar('orden'),
    sustituciones: contar('sustitución'),
    perseveraciones: contar('perseveración'),
  }
}
