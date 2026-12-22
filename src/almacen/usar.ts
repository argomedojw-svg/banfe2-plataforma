import { useSyncExternalStore } from 'react'
import { ID_EJEMPLO, tienda, tiendaDelEjemplo } from '.'
import type { EvaluacionGuardada } from './evaluacion'
import type { Escritura, Estado } from './tienda'

export function useTienda(): Estado {
  return useSyncExternalStore(tienda.suscribir, tienda.leer)
}

export interface Edicion {
  evaluacion: EvaluacionGuardada
  /** El caso del manual: se puede cambiar, pero no se guarda. */
  esEjemplo: boolean
  /** `null`: todo está guardado. */
  escritura: Escritura | null
  cambiar: (cambio: Partial<EvaluacionGuardada>) => void
}

/** Una evaluación y cómo cambiarla. Devuelve el estado de carga si todavía no la tiene. */
export function useEvaluacion(id: string): Edicion | Estado['carga'] {
  const esEjemplo = id === ID_EJEMPLO
  const de = esEjemplo ? tiendaDelEjemplo : tienda
  const { carga, evaluaciones, escrituras } = useSyncExternalStore(de.suscribir, de.leer)
  const evaluacion = evaluaciones.find((candidata) => candidata.id === id)
  if (!evaluacion) return carga
  return {
    evaluacion,
    esEjemplo,
    escritura: esEjemplo ? null : (escrituras[id] ?? null),
    cambiar: (cambio) => de.cambiar(id, cambio),
  }
}
