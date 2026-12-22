/** Motor de calificación de la BANFE-2. No depende de la interfaz ni del navegador. */
export { cadenaDe, cadenaDePerfil, type Eslabon } from './cadena'
export {
  calificar,
  subtotal,
  variablesDelGrupo,
  type Aviso,
  type Evaluacion,
  type FilaDePerfil,
  type Resultado,
  type ResultadoConBaremo,
  type ResultadoDeArea,
  type ResultadoDeColumna,
  type Sumando,
} from './calificar'
export { escribirNivelPerfil, escribirNormalizada, type Normalizada } from './clasificar'
export { comparar, type CambioDeColumna, type Comparacion } from './comparar'
export {
  DATOS,
  describirGrupo,
  escribirRango,
  filaDeTablaA,
  filasCercanas,
  NOMBRE_COLUMNA,
  NOMBRE_SECCION,
  tablaA,
  tablaB,
} from './datos'
export {
  estaTomada,
  type DecisionPendiente,
  type DecisionTomada,
  type Eleccion,
  type Elecciones,
  type Origen,
} from './decisiones'
export { leerNatural, type Natural, type Naturales } from './entrada'
export { edadCumplida, elegirGrupo, type SeleccionDeGrupo } from './grupo'
export type { Columna, GrupoNormativo, Nivel } from './tipos'
export {
  esVariable,
  LISTA_DE_VARIABLES,
  VARIABLES,
  type Area,
  type Seccion,
  type Variable,
} from './variables'
