import { PREFIJO_DE_PRACTICA } from '../almacen'
import { crearEvaluacion, type EvaluacionGuardada } from '../almacen/evaluacion'
import type { IdGrupo } from '../motor'
import { buscarPersona, escribirId, ULTIMO_NUMERO } from '../practica/personas'
import { hoy } from '../ui/textos'

/** Una aplicación de práctica: la persona es inventada y se guarda aparte de las reales. */
export function crearPractica(grupo: IdGrupo, azar = Math.random()): EvaluacionGuardada {
  const { persona } = buscarPersona(escribirId(grupo, 1 + Math.floor(azar * ULTIMO_NUMERO)))!
  const { nombre, edad, escolaridad } = persona
  const evaluacion = crearEvaluacion({
    persona: `${nombre} (persona ficticia)`,
    fecha: hoy(),
    nacimiento: null,
    edad,
    escolaridad,
  })
  return { ...evaluacion, id: `${PREFIJO_DE_PRACTICA}${evaluacion.id}` }
}
