import { useSyncExternalStore } from 'react'
import { claseDe, tienda, TIENDAS, type Clase } from '.'
import type { EvaluacionGuardada } from './evaluacion'
import type { Escritura, Estado, Tienda } from './tienda'

export function useTienda(una: Tienda = tienda): Estado {
  return useSyncExternalStore(una.suscribir, una.leer)
}

export interface Edicion {
  evaluacion: EvaluacionGuardada
  clase: Clase
  /** Donde está guardada. */
  tienda: Tienda
  /** `null`: todo está guardado. */
  escritura: Escritura | null
  cambiar: (cambio: Partial<EvaluacionGuardada>) => void
}

/** Una evaluación y cómo cambiarla. Devuelve el estado de carga si todavía no la tiene. */
export function useEvaluacion(id: string): Edicion | Estado['carga'] {
  const clase = claseDe(id)
  const suya = TIENDAS[clase]
  const { carga, evaluaciones, escrituras } = useTienda(suya)
  const evaluacion = evaluaciones.find((candidata) => candidata.id === id)
  if (!evaluacion) return carga
  return {
    evaluacion,
    clase,
    tienda: suya,
    escritura: clase === 'ejemplo' ? null : (escrituras[id] ?? null),
    cambiar: (cambio) => suya.cambiar(id, cambio),
  }
}
