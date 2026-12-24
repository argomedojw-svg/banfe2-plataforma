import { CON_FICHA, FICHAS, NOMBRE_DE_PARTE } from '../contenido/fichas'
import { LECCIONES, type LeccionSituada } from '../contenido/teoria'
import type { Capitulo, IdSubprueba, Pantalla } from '../contenido/tipos'
import { PREGUNTAS } from '../practica/preguntas'
import { NIVELES, type Nivel } from '../practica/tipos'
import type { Estudio } from './base'
import { ultimasRespuestas } from './preguntas'
import {
  claveDeLeccion,
  claveDePantalla,
  nivelesHechos,
  porRepetir,
  type PorRepetir,
} from './progreso'
import { siguienteDe, simulacrosDe } from './simulacro'

export type SiguientePaso =
  | ({ tipo: 'leccion' } & LeccionSituada)
  | { tipo: 'leer'; subprueba: IdSubprueba; pantalla: Pantalla; parte: string }
  | { tipo: 'practicar'; subprueba: IdSubprueba; nivel: Nivel }
  | { tipo: 'repetir'; repetir: PorRepetir }
  /** Las que nunca se contestaron. */
  | { tipo: 'preguntas'; quedan: number }
  | { tipo: 'laboratorio' }
  | { tipo: 'simulacro' }

/**
 * Ruta sugerida: los capítulos 1 y 2; cada subprueba, con su ficha y sus tres niveles; y los
 * capítulos 3 y 4, que explican qué valen los números. Después, lo que haya por repetir y lo que
 * junta todas las subpruebas: preguntas, un protocolo por calificar y un simulacro.
 */
export function siguientePaso(estudio: Estudio): SiguientePaso | null {
  const { vistas, intentos } = estudio
  const leccionQueFalta = (momento: Capitulo['momento']): SiguientePaso | null => {
    const falta = LECCIONES.find(
      ({ capitulo, leccion }) => capitulo.momento === momento && !vistas[claveDeLeccion(leccion.id)],
    )
    return falta ? { tipo: 'leccion', ...falta } : null
  }

  const antes = leccionQueFalta('antes')
  if (antes) return antes
  for (const subprueba of CON_FICHA) {
    const pantalla = FICHAS[subprueba].pantallas.find(
      ({ id }) => !vistas[claveDePantalla(subprueba, id)],
    )
    if (pantalla) {
      return { tipo: 'leer', subprueba, pantalla, parte: NOMBRE_DE_PARTE[pantalla.parte] }
    }
    const hechos = nivelesHechos(estudio, subprueba)
    const nivel = NIVELES.find((uno) => !hechos.includes(uno))
    if (nivel) return { tipo: 'practicar', subprueba, nivel }
  }
  const despues = leccionQueFalta('despues')
  if (despues) return despues
  const [repetir] = porRepetir(estudio)
  if (repetir) return { tipo: 'repetir', repetir }
  const contestadas = ultimasRespuestas(intentos)
  const quedan = PREGUNTAS.filter(({ id }) => !contestadas[id]).length
  if (quedan > 0) return { tipo: 'preguntas', quedan }
  if (!intentos.some(({ laboratorio }) => laboratorio?.marcador)) return { tipo: 'laboratorio' }
  const hizoUno = simulacrosDe(intentos).some((una) => siguienteDe(intentos, una) === null)
  return hizoUno ? null : { tipo: 'simulacro' }
}
