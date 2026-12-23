import { useSyncExternalStore } from 'react'
import { abrirBaseDeEstudio } from './base'
import { crearTiendaDeEstudio, type EstadoDeEstudio } from './tienda'

/** Progreso y práctica, guardados en este navegador. */
export const estudio = crearTiendaDeEstudio(abrirBaseDeEstudio())

export function useEstudio(): EstadoDeEstudio {
  return useSyncExternalStore(estudio.suscribir, estudio.leer)
}

export type { Estudio, Intento, RetoHecho } from './base'
