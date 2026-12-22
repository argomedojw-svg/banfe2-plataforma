/** Motor de calificación de la BANFE-2. No depende de la interfaz ni del navegador. */
export { cadenaDe, type Eslabon } from './cadena'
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
export { escribirNivelPerfil, escribirNormalizada } from './clasificar'
export { DATOS, describirGrupo, escribirRango, NOMBRE_COLUMNA, tablaA, tablaB } from './datos'
export type { DecisionPendiente, DecisionTomada, Eleccion, Elecciones } from './decisiones'
export { leerNatural, type Natural, type Naturales } from './entrada'
export { edadCumplida, elegirGrupo, type SeleccionDeGrupo } from './grupo'
export { VARIABLES, type Area, type Variable } from './variables'
