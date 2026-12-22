import { clasificarPerfil, clasificarTotal, type NivelPerfil, type Normalizada } from './clasificar'
import { codificar } from './codificar'
import { citarTabla, tablaB } from './datos'
import {
  decisionDeRedondeo,
  estaTomada,
  resolver,
  type DecisionPendiente,
  type DecisionTomada,
  type Elecciones,
} from './decisiones'
import { sinCodigo999, type Natural, type Naturales } from './entrada'
import { elegirGrupo, type SeleccionDeGrupo } from './grupo'
import { normalizar } from './normalizar'
import { ubicarEnPerfil, type CeldaDelPerfil } from './perfil'
import { redondear, type CriterioMedio } from './redondeo'
import type { Codigo, Columna, GrupoNormativo, Nivel, Rango } from './tipos'
import { revisarCoherencia, revisarNatural } from './validar'
import {
  esVariable,
  LISTA_DE_VARIABLES,
  VARIABLES,
  type Area,
  type Seccion,
  type Variable,
} from './variables'

export interface Evaluacion {
  /** Años cumplidos a la fecha de evaluación. */
  edad: number
  /** Años completos. Hace falta desde los 16 años. */
  escolaridad: number | null
  naturales: Naturales
  elecciones?: Elecciones
}

/** Por qué una puntuación no entra en la suma. Ninguna de estas causas equivale a cero. */
export type Ausencia =
  /** Todavía no se ha escrito. */
  | 'sin-registrar'
  /** No se realizó: el 999 del manual. */
  | 'no-aplicada'
  /** Lo escrito no puede ser. */
  | 'imposible'
  /** Quien califica la dejó en blanco ante una errata. */
  | 'sin-valor'

export interface Sumando {
  variable: Variable
  /** `codigo` pasa por la tabla A; `directa` se suma tal cual. */
  via: 'codigo' | 'directa'
  estado: 'calculado' | 'pendiente' | Ausencia
  /** Lo que se escribió, sin redondear. */
  registrado: Natural | null
  natural: number | null
  codigo: 0 | Codigo | null
  rango: Rango | null
  /** Lo que entra en la suma del área. */
  aporta: number | null
  decision: DecisionTomada | null
}

export interface ResultadoDeColumna {
  columna: Columna
  /** Tabla B de la que sale la normalizada. */
  tabla: string
  /**
   * `incompleta`: falta alguna puntuación, y el manual no da regla de prorrateo.
   * `pendiente`: falta una decisión.
   * `sin-valor`: se suma, pero quien califica dejó en blanco la normalizada.
   */
  estado: 'completa' | 'pendiente' | 'incompleta' | 'sin-valor'
  natural: number | null
  normalizada: Normalizada | null
  /** Más de uno solo si la tabla impresa no permite decidir. */
  niveles: Nivel[]
  decision: DecisionTomada | null
}

export interface ResultadoDeArea extends ResultadoDeColumna {
  sumandos: Sumando[]
}

export interface FilaDePerfil {
  variable: Variable
  estado: 'ubicada' | 'pendiente' | 'sin-celda' | Ausencia
  natural: number | null
  nivel: NivelPerfil | null
  celdas: CeldaDelPerfil[]
  niveles: Nivel[]
  /** Por qué no se ubica, si no se ubica. */
  motivo: string | null
}

export interface Aviso {
  clase: 'imposible' | 'improbable' | 'incoherencia' | 'no-corresponde' | 'errata'
  puntuaciones: (Variable | Columna)[]
  texto: string
  fuente: string
}

export interface ResultadoConBaremo {
  tipo: 'con-baremo'
  grupo: GrupoNormativo
  areas: Record<Area, ResultadoDeArea>
  total: ResultadoDeColumna
  perfil: FilaDePerfil[]
  pendientes: DecisionPendiente[]
  tomadas: DecisionTomada[]
  avisos: Aviso[]
  /** No queda nada por decidir, registrar ni corregir. */
  cerrable: boolean
}

/** Se registra y se revisa lo escrito, pero no se codifica ni se normaliza. */
export type ResultadoSinBaremo = Exclude<SeleccionDeGrupo, { tipo: 'con-baremo' }> & {
  avisos: Aviso[]
}

export type Resultado = ResultadoConBaremo | ResultadoSinBaremo

export interface PuntuacionPedida {
  variable: Variable
  area: Area
  via: Sumando['via']
}

/** Puntuaciones que se piden en un grupo, en el orden de la hoja de resumen. */
export function variablesDelGrupo({ sumandos }: GrupoNormativo): PuntuacionPedida[] {
  return LISTA_DE_VARIABLES.flatMap((variable): PuntuacionPedida[] => {
    for (const area of ['OM', 'PFA', 'DL'] as const) {
      const { codificadas, naturales_directas } = sumandos[area]
      if (codificadas.includes(variable)) return [{ variable, area, via: 'codigo' }]
      if (naturales_directas.includes(variable)) return [{ variable, area, via: 'directa' }]
    }
    return []
  })
}

/** Subtotal de una sección de la hoja de resumen. `null` si algún sumando falta. */
export function subtotal({ sumandos }: ResultadoDeArea, seccion: Seccion): number | null {
  return sumar(sumandos.filter(({ variable }) => VARIABLES[variable].seccion === seccion))
}

function sumar(sumandos: readonly { aporta: number | null }[]): number | null {
  let suma = 0
  for (const { aporta } of sumandos) {
    if (aporta === null) return null
    suma += aporta
  }
  return suma
}

/** Reúne las decisiones y los avisos que van apareciendo al calificar. */
class Hallazgos {
  readonly avisos: Aviso[] = []
  private readonly decisiones = new Map<string, DecisionPendiente | DecisionTomada>()

  anotar(decision: DecisionPendiente | DecisionTomada | null): void {
    if (decision) this.decisiones.set(decision.id, decision)
  }

  get pendientes(): DecisionPendiente[] {
    return [...this.decisiones.values()].filter((decision) => !estaTomada(decision))
  }

  get tomadas(): DecisionTomada[] {
    return [...this.decisiones.values()].filter(estaTomada)
  }
}

type Leida =
  | { estado: Ausencia; registrado: Natural | null }
  | { estado: 'valida'; registrado: number }

type Leidas = ReadonlyMap<Variable, Leida>

function leer(
  variable: Variable,
  edad: number,
  naturales: Naturales,
  hallazgos: Hallazgos,
): Leida {
  const escrito = naturales[variable]
  if (escrito === undefined) return { estado: 'sin-registrar', registrado: null }
  const registrado = sinCodigo999(escrito)
  if (registrado === 'no-aplicada') return { estado: 'no-aplicada', registrado }

  const problemas = revisarNatural(variable, registrado, edad)
  for (const { gravedad, texto, fuente } of problemas) {
    hallazgos.avisos.push({ clase: gravedad, puntuaciones: [variable], texto, fuente })
  }
  const imposible = problemas.some(({ gravedad }) => gravedad === 'imposible')
  return { estado: imposible ? 'imposible' : 'valida', registrado }
}

/** Lee las puntuaciones pedidas y anota lo que no puede ser o no encaja. */
function leerTodas(
  variables: readonly Variable[],
  { edad, naturales }: Evaluacion,
  hallazgos: Hallazgos,
): Leidas {
  const leidas = new Map(
    variables.map((variable) => [variable, leer(variable, edad, naturales, hallazgos)] as const),
  )
  const validas: Naturales = {}
  for (const [variable, leida] of leidas) {
    if (leida.estado === 'valida') validas[variable] = leida.registrado
  }
  for (const { variables: enDuda, texto, fuente } of revisarCoherencia(validas)) {
    hallazgos.avisos.push({ clase: 'incoherencia', puntuaciones: enDuda, texto, fuente })
  }
  return leidas
}

function decidirMedios(
  leidas: Leidas,
  elecciones: Elecciones,
  hallazgos: Hallazgos,
): CriterioMedio | null {
  const medios = [...leidas].flatMap(([variable, leida]) =>
    leida.estado === 'valida' && redondear(leida.registrado, null) === null ? [variable] : [],
  )
  if (medios.length === 0) return null
  const decision = resolver(decisionDeRedondeo(medios), elecciones)
  hallazgos.anotar(decision)
  if (!estaTomada(decision)) return null
  return decision.eleccion === 'sube' ? 'sube' : 'baja'
}

function calcularSumando(
  grupo: GrupoNormativo,
  variable: Variable,
  via: Sumando['via'],
  leida: Leida,
  medio: CriterioMedio | null,
  elecciones: Elecciones,
  hallazgos: Hallazgos,
): Sumando {
  const base = {
    variable,
    via,
    registrado: leida.registrado,
    natural: null,
    codigo: null,
    rango: null,
    aporta: null,
    decision: null,
  }
  if (leida.estado !== 'valida') return { ...base, estado: leida.estado }

  const natural = redondear(leida.registrado, medio)
  if (natural === null) return { ...base, estado: 'pendiente' }
  if (via === 'directa') return { ...base, estado: 'calculado', natural, aporta: natural }

  const codificacion = codificar(grupo, variable, natural, elecciones)
  hallazgos.anotar(codificacion.decision)
  if (codificacion.estado !== 'codificada') {
    return { ...base, natural, estado: codificacion.estado }
  }
  const { codigo, rango, decision } = codificacion
  return { ...base, estado: 'calculado', natural, codigo, rango, aporta: codigo, decision }
}

function calcularColumna(
  grupo: GrupoNormativo,
  columna: Columna,
  natural: number | null,
  incompleta: boolean,
  elecciones: Elecciones,
  hallazgos: Hallazgos,
): ResultadoDeColumna {
  const tabla = citarTabla(tablaB(grupo.id, columna), grupo)
  const base = { columna, tabla, natural, normalizada: null, niveles: [], decision: null }
  if (natural === null) return { ...base, estado: incompleta ? 'incompleta' : 'pendiente' }

  const normalizacion = normalizar(grupo, columna, natural, elecciones)
  hallazgos.anotar(normalizacion.decision)
  if (normalizacion.estado !== 'normalizada') return { ...base, estado: normalizacion.estado }

  const { normalizada, decision, sinEfecto } = normalizacion
  if (sinEfecto) {
    hallazgos.avisos.push({
      clase: 'errata',
      puntuaciones: [columna],
      texto:
        `Impreso: ${sinEfecto.impreso}. Propuesto: ${sinEfecto.propuesto}. ` +
        `${sinEfecto.motivo}. Las dos lecturas dan el mismo resultado`,
      fuente: tabla,
    })
  }
  return { ...base, estado: 'completa', normalizada, niveles: clasificarTotal(normalizada), decision }
}

function calcularArea(
  grupo: GrupoNormativo,
  area: Area,
  sumandos: Sumando[],
  elecciones: Elecciones,
  hallazgos: Hallazgos,
): ResultadoDeArea {
  const incompleta = sumandos.some(
    ({ estado }) => estado !== 'calculado' && estado !== 'pendiente',
  )
  const natural = sumar(sumandos)
  return {
    ...calcularColumna(grupo, area, natural, incompleta, elecciones, hallazgos),
    sumandos,
  }
}

function calcularFilaDePerfil(
  grupo: GrupoNormativo,
  { variable, natural, estado }: Sumando,
  elecciones: Elecciones,
  hallazgos: Hallazgos,
): FilaDePerfil {
  const base = { variable, natural, nivel: null, celdas: [], niveles: [], motivo: null }
  // Sin código no hay suma, pero con la natural basta para ubicarla en el perfil.
  if (natural === null) return { ...base, estado: estado === 'calculado' ? 'pendiente' : estado }

  const ubicacion = ubicarEnPerfil(grupo, variable, natural, elecciones)
  if (ubicacion.estado === 'sin-celda') {
    return { ...base, estado: 'sin-celda', motivo: ubicacion.motivo }
  }
  hallazgos.anotar(ubicacion.decision)
  if (ubicacion.estado !== 'ubicada') return { ...base, estado: ubicacion.estado }

  const { nivel, celdas, errata } = ubicacion
  if (errata) {
    hallazgos.avisos.push({
      clase: 'errata',
      puntuaciones: [variable],
      texto: `Impreso en el perfil: ${errata.impreso}. ${errata.motivo}. El valor cae en dos celdas y se muestra el intervalo`,
      fuente: citarTabla('del perfil', grupo),
    })
  }
  return { ...base, estado: 'ubicada', nivel, celdas, niveles: clasificarPerfil(nivel) }
}

/**
 * Califica una evaluación. No guarda nada y siempre devuelve lo mismo para los mismos
 * datos: el resultado se puede recalcular en cualquier momento.
 */
export function calificar(evaluacion: Evaluacion): Resultado {
  const { edad, escolaridad, naturales, elecciones = {} } = evaluacion
  const hallazgos = new Hallazgos()
  const seleccion = elegirGrupo(edad, escolaridad)
  if (seleccion.tipo !== 'con-baremo') {
    leerTodas(LISTA_DE_VARIABLES, evaluacion, hallazgos)
    return { ...seleccion, avisos: hallazgos.avisos }
  }

  const { grupo } = seleccion
  const pedidas = variablesDelGrupo(grupo)
  const leidas = leerTodas(
    pedidas.map(({ variable }) => variable),
    evaluacion,
    hallazgos,
  )

  const sobrantes = Object.keys(naturales)
    .filter(esVariable)
    .filter((variable) => {
      const natural = naturales[variable]
      return !leidas.has(variable) && natural !== undefined && sinCodigo999(natural) !== 'no-aplicada'
    })
  if (sobrantes.length > 0) {
    hallazgos.avisos.push({
      clase: 'no-corresponde',
      puntuaciones: sobrantes,
      texto: 'Estas puntuaciones no se piden en este grupo: no se codifican ni se suman',
      fuente: 'Lista de sumandos del grupo en banfe2_datos.json',
    })
  }

  const medio = decidirMedios(leidas, elecciones, hallazgos)
  const porArea: Record<Area, Sumando[]> = { OM: [], PFA: [], DL: [] }
  for (const { variable, area, via } of pedidas) {
    const leida = leidas.get(variable) ?? { estado: 'sin-registrar', registrado: null }
    porArea[area].push(
      calcularSumando(grupo, variable, via, leida, medio, elecciones, hallazgos),
    )
  }

  const calcular = (area: Area) =>
    calcularArea(grupo, area, porArea[area], elecciones, hallazgos)
  const areas = { OM: calcular('OM'), PFA: calcular('PFA'), DL: calcular('DL') }
  const lista = [areas.OM, areas.PFA, areas.DL]

  // El total es la suma de las naturales de las áreas, nunca el promedio de sus normalizadas.
  const total = calcularColumna(
    grupo,
    'TOTAL',
    sumar(lista.map(({ natural }) => ({ aporta: natural }))),
    lista.some(({ estado }) => estado === 'incompleta'),
    elecciones,
    hallazgos,
  )

  const sumandos = lista.flatMap((area) => area.sumandos)
  const perfil = sumandos.map((sumando) =>
    calcularFilaDePerfil(grupo, sumando, elecciones, hallazgos),
  )
  const { avisos, pendientes, tomadas } = hallazgos
  return {
    tipo: 'con-baremo',
    grupo,
    areas,
    total,
    perfil,
    pendientes,
    tomadas,
    avisos,
    cerrable:
      pendientes.length === 0 &&
      sumandos.every(({ estado }) => estado !== 'sin-registrar' && estado !== 'imposible'),
  }
}
