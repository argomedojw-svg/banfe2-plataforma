import { DATOS } from '../motor'
import { abrirBaseDelNavegador, type Base } from './base'
import { EN_BLANCO, type EvaluacionGuardada } from './evaluacion'
import { crearTienda, type Tienda } from './tienda'

/** Las evaluaciones guardadas en este navegador. */
export const tienda = crearTienda(abrirBaseDelNavegador('banfe2-evaluaciones'))

/** Las aplicaciones de práctica, con personas ficticias. */
export const tiendaDePractica = crearTienda(abrirBaseDelNavegador('banfe2-practica'))

export const ID_EJEMPLO = 'caso-del-manual'
/** Así empieza el identificador de una aplicación de práctica: nunca se confunde con una real. */
export const PREFIJO_DE_PRACTICA = 'practica-'

const DEL_SIMULACRO = `${PREFIJO_DE_PRACTICA}simulacro-`
/** Un simulacro terminado se guarda como práctica: así su informe no se pierde. */
export const idDelSimulacro = (persona: string): string => `${DEL_SIMULACRO}${persona}`
/** La persona inventada de un simulacro. `null` si la práctica se hizo con el material. */
export const simulacroDe = (id: string): string | null =>
  id.startsWith(DEL_SIMULACRO) ? id.slice(DEL_SIMULACRO.length) : null

const { edad, escolaridad, naturales } = DATOS.caso_manual

/** El caso de estudio del manual, tal como viene impreso. */
export const EJEMPLO: EvaluacionGuardada = {
  ...EN_BLANCO,
  id: ID_EJEMPLO,
  persona: 'Caso del manual',
  fecha: '',
  nacimiento: null,
  edad,
  escolaridad,
  naturales,
  creada: '',
  modificada: '',
  revision: 1,
}

/** Se puede cambiar para ver qué pasa, pero no se escribe en ningún sitio. */
const memoria: Base = {
  listar: async () => [EJEMPLO],
  guardar: async ({ revision }) => revision + 1,
  imponer: async () => undefined,
  borrar: async () => undefined,
  alCambiar: () => undefined,
}

export const tiendaDelEjemplo = crearTienda(memoria)

/** De qué evaluación se trata: una real, el caso del manual o una de práctica. */
export type Clase = 'real' | 'ejemplo' | 'practica'

export const claseDe = (id: string): Clase =>
  id === ID_EJEMPLO ? 'ejemplo' : id.startsWith(PREFIJO_DE_PRACTICA) ? 'practica' : 'real'

export const TIENDAS: Readonly<Record<Clase, Tienda>> = {
  real: tienda,
  ejemplo: tiendaDelEjemplo,
  practica: tiendaDePractica,
}
