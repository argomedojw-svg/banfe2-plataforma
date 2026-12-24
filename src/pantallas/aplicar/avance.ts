import type { EvaluacionGuardada } from '../../almacen/evaluacion'
import { resumir } from '../../ui/resumen'
import { filtrar } from '../registro/repartir'

/** Las subpruebas de su grupo, en el orden del protocolo, y por cuál va la aplicación. */
export function avanceDe(evaluacion: EvaluacionGuardada) {
  const resumen = resumir(evaluacion)
  const subpruebas = filtrar(new Set(resumen.pedidas))
  const { terminadas } = evaluacion.aplicacion
  return {
    ...resumen,
    subpruebas,
    hechas: subpruebas.filter(({ id }) => terminadas.includes(id)).length,
    /** `null` cuando ya no queda ninguna. */
    siguiente: subpruebas.find(({ id }) => !terminadas.includes(id)) ?? null,
  }
}
