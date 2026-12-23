import { SIN_DETALLE } from '../detalle/registro'
import { DATOS } from '../motor'
import { abrirBaseDelNavegador, SIN_COPIA, type Base } from './base'
import type { EvaluacionGuardada } from './evaluacion'
import { crearTienda } from './tienda'

/** Las evaluaciones guardadas en este navegador. */
export const tienda = crearTienda(abrirBaseDelNavegador())

export const ID_EJEMPLO = 'caso-del-manual'

const { edad, escolaridad, naturales } = DATOS.caso_manual

/** El caso de estudio del manual, tal como viene impreso. */
export const EJEMPLO: EvaluacionGuardada = {
  id: ID_EJEMPLO,
  persona: 'Caso del manual',
  fecha: '',
  nacimiento: null,
  edad,
  escolaridad,
  naturales,
  ...SIN_DETALLE,
  elecciones: {},
  creada: '',
  modificada: '',
  revision: 1,
  cierre: null,
}

/** Se puede cambiar para ver qué pasa, pero no se escribe en ningún sitio. */
const memoria: Base = {
  listar: async () => [EJEMPLO],
  guardar: async ({ revision }) => revision + 1,
  imponer: async () => undefined,
  borrar: async () => undefined,
  leerCopia: async () => SIN_COPIA,
  anotarCopia: async () => undefined,
  alCambiar: () => undefined,
}

export const tiendaDelEjemplo = crearTienda(memoria)
