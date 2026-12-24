/** Motor de calificación de la BANFE-2. No depende de la interfaz ni del navegador. */
export { cadenaDe, cadenaDePerfil, NOMBRE_ORIGEN, type Eslabon } from './cadena'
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
  type ResultadoSinBaremo,
  type Sumando,
} from './calificar'
export {
  clasificarTotal,
  escribirNivelPerfil,
  escribirNormalizada,
  MEJOR_NIVEL,
  PEOR_NIVEL,
  type Normalizada,
} from './clasificar'
export { comparar, type CambioDePuntuacion, type Comparacion } from './comparar'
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
  ID_REDONDEO,
  type DecisionPendiente,
  type DecisionTomada,
  type Eleccion,
  type Elecciones,
  type Origen,
} from './decisiones'
export { leerNatural, type Natural, type Naturales } from './entrada'
export { edadCumplida, elegirGrupo, type SeleccionDeGrupo } from './grupo'
export { normalizar } from './normalizar'
export { redondear, type CriterioMedio } from './redondeo'
export { sensibilidad } from './sensibilidad'
export {
  ACIERTOS_POR_SERIE,
  calificarCartas,
  CARTAS_BASE,
  coincidencias,
  contarCartas,
  LETRAS,
  SECUENCIA,
  TARJETAS,
  type CalificacionCartas,
  type Carta,
  type ClaseAdmitida,
  type ClaseDeError,
  type Color,
  type Criterio,
  type EnsayoDeCartas,
  type Forma,
  type Letra,
} from './subpruebas/cartas'
export {
  clasificarFluidez,
  contarFluidez,
  EDAD_CON_CONTEXTO,
  LIMITE_DE_FLUIDEZ,
  LINEAS_DE_FLUIDEZ,
  type CalificacionFluidez,
  type ClaseDeVerbo,
  type PalabraDeFluidez,
} from './subpruebas/fluidez'
export {
  calificarHanoi,
  EDAD_DE_CUATRO_DISCOS,
  minimoDeHanoi,
  moverDiscos,
  POSTES,
  torreInicial,
  type CalificacionHanoi,
  type DiscosDeHanoi,
  type Lugar,
  type MovimientoDeHanoi,
  type MovimientoHecho,
  type Poste,
  type Torres,
} from './subpruebas/hanoi'
export {
  BLOQUES,
  calificarJuego,
  CARTAS_POR_BLOQUE,
  CASILLAS_DEL_JUEGO,
  castigoDeBloque,
  contarJugadas,
  jugar,
  LIMITE_DEL_JUEGO,
  type BloqueDePuntos,
  type CalificacionJuego,
  type Jugada,
  type PorBloque,
} from './subpruebas/juegoDeCartas'
export {
  calificarLaberintos,
  pasaDeLaMitad,
  type CalificacionLaberintos,
  type FilaDeLaberinto,
} from './subpruebas/laberintos'
export {
  calificarMetamemoria,
  calificarRecuerdo,
  ENSAYOS_DE_METAMEMORIA,
  PALABRAS_DE_METAMEMORIA,
  type CalificacionMetamemoria,
  type EnsayoDeMetamemoria,
  type RecuerdoCalificado,
} from './subpruebas/metamemoria'
export {
  calificarLista,
  ENSAYOS_POR_LISTA,
  LISTAS,
  ordenar,
  type CalificacionDeLista,
  type NumeroDeLista,
  type PalabraDicha,
} from './subpruebas/ordenamiento'
export type { TipoDePalabra } from './subpruebas/palabras'
export {
  calificarRefranes,
  LIMITE_DE_REFRANES,
  puntosDeRefran,
  REFRANES,
  type OpcionDeRefran,
  type Refran,
} from './subpruebas/refranes'
export {
  calificarSemanticas,
  FIGURAS_MINIMAS,
  GRUPOS_POR_HOJA,
  LAMINA_3,
  LIMITE_DE_SEMANTICAS,
  PUNTOS_POR_TIPO,
  TIPOS_DE_CATEGORIA,
  type Animal,
  type CalificacionSemantica,
  type CategoriaSemantica,
  type GrupoSemantico,
  type TipoDeCategoria,
} from './subpruebas/semanticas'
export {
  calificarSenalamiento,
  LAMINA_1,
  sonContiguas,
  type CalificacionSenalamiento,
  type Figura,
  type Senalamiento,
} from './subpruebas/senalamiento'
export {
  calificarSerie,
  SERIES,
  serieImpresa,
  type CalificacionSerie,
  type RespuestaDeSerie,
  type Serie,
} from './subpruebas/series'
export {
  calificarStroop,
  COLUMNAS_STROOP,
  esColumnaDeColor,
  FILAS_STROOP,
  LAMINAS_STROOP,
  marcarStroop,
  MAXIMO_STROOP,
  palabrasStroop,
  respuestaStroop,
  type CalificacionStroop,
  type FormaStroop,
  type MarcaStroop,
  type NombreDeColor,
  type PalabraStroop,
} from './subpruebas/stroop'
export {
  calificarEnsayoVisoespacial,
  calificarVisoespacial,
  SECUENCIAS_VISOESPACIALES,
  type CalificacionVisoespacial,
  type EnsayoVisoespacial,
  type FiguraSenalada,
  type NivelVisoespacial,
} from './subpruebas/visoespacial'
export type { Columna, GrupoNormativo, IdGrupo, Nivel } from './tipos'
export {
  esOrdenamiento,
  esVariable,
  limiteDeTiempo,
  LISTA_DE_VARIABLES,
  VARIABLES,
  type Area,
  type Seccion,
  type Variable,
} from './variables'
