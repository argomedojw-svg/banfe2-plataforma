import {
  subtotal,
  type FilaDePerfil,
  type ResultadoConBaremo,
  type ResultadoDeColumna,
  type Sumando,
} from './calificar'
import { escribirNivelPerfil, escribirNormalizada } from './clasificar'
import { citarTabla, DATOS, escribirRango, NOMBRE_COLUMNA, NOMBRE_SECCION, tablaA } from './datos'
import {
  ID_REDONDEO,
  type DecisionPendiente,
  type DecisionTomada,
  type Eleccion,
  type Origen,
} from './decisiones'
import type { Columna, Escalon, Nivel } from './tipos'
import { esVariable, VARIABLES, type Seccion, type Variable } from './variables'

/** Un paso de «¿De dónde sale este número?», con la fuente que lo respalda. */
export interface Eslabon {
  texto: string
  fuente: string
}

const REGISTRO = 'Registro de la evaluación'
const HOJA = 'Protocolo, hoja de resumen'
const NATURALES = 'Manual, cap. 4, «Cálculo de puntuaciones naturales»'
const NORMALIZADAS = 'Manual, cap. 4, «Cálculo de puntuaciones normalizadas»'
const PERFIL = 'Manual, cap. 4, «Perfil general de ejecución»'
const LISTA_DEL_GRUPO = 'Lista de sumandos del grupo en banfe2_datos.json'

const AUSENCIAS: Partial<Record<Sumando['estado'], string>> = {
  'sin-registrar': 'Falta registrarla: el área queda incompleta',
  'no-aplicada': 'No aplicada: el área queda incompleta. No es un cero',
  imposible: 'El valor escrito no es posible: el área queda incompleta',
  'sin-valor': 'Decidiste dejarla sin código: el área queda incompleta',
}

export const NOMBRE_ORIGEN: Record<Origen, string> = {
  impreso: 'lo impreso',
  propuesto: 'lo propuesto',
  'impreso y propuesto': 'lo impreso y lo propuesto',
  propio: 'criterio propio',
  'sin valor': 'sin valor',
}

function escribirEleccion(eleccion: Eleccion): string {
  return eleccion === 'fuera-de-tabla' ? 'dejarla fuera de la tabla' : `${eleccion}`
}

function escribirDuda({ impreso, propuesto }: DecisionPendiente): string {
  const correccion = propuesto === null ? 'Sin corrección propuesta' : `Propuesto: ${propuesto}`
  return `Impreso: ${impreso}. ${correccion}`
}

function escribirDecision(decision: DecisionTomada): string {
  const eleccion = `${escribirEleccion(decision.eleccion)} (${NOMBRE_ORIGEN[decision.origen]})`
  return `Elegiste ${eleccion}. ${escribirDuda(decision)}`
}

function escribirPendiente(decision: DecisionPendiente): string {
  // El redondeo no enfrenta lo impreso con una corrección: ahí basta el motivo.
  const duda = decision.clase === 'redondeo' ? [] : [escribirDuda(decision)]
  return ['Falta tu decisión', ...duda, decision.motivo].join('. ')
}

/** El redondeo de un 0.5 exacto no es una regla del manual, sino una elección: se dice. */
function eslabonDeRedondeo(
  { tomadas }: ResultadoConBaremo,
  variable: Variable,
  natural: number,
): Eslabon {
  const elegido = tomadas.find(
    ({ id, puntuaciones }) => id === ID_REDONDEO && puntuaciones.includes(variable),
  )
  if (!elegido) return { texto: `Se redondea a ${natural}`, fuente: NATURALES }
  return {
    texto: `Se redondea a ${natural} porque elegiste que 0.5 exacto ${elegido.eleccion}`,
    fuente: 'Decisión tuya: el manual no lo indica',
  }
}

function pendienteDe(
  { pendientes }: ResultadoConBaremo,
  puntuacion: Variable | Columna,
): Eslabon[] {
  return pendientes
    .filter(({ clase, puntuaciones }) => clase !== 'perfil' && puntuaciones.includes(puntuacion))
    .map((decision) => ({
      texto: escribirPendiente(decision),
      fuente: decision.tabla ?? NATURALES,
    }))
}

function cadenaDeSumando(resultado: ResultadoConBaremo, sumando: Sumando): Eslabon[] {
  const { variable, via, estado, registrado, natural, codigo, rango, decision } = sumando
  const eslabones: Eslabon[] = []
  if (typeof registrado === 'number') {
    eslabones.push({ texto: `Puntuación natural: ${registrado}`, fuente: REGISTRO })
  }
  const ausencia = AUSENCIAS[estado]
  if (ausencia) return [...eslabones, { texto: ausencia, fuente: REGISTRO }]

  if (natural !== null && natural !== registrado) {
    eslabones.push(eslabonDeRedondeo(resultado, variable, natural))
  }
  if (estado === 'pendiente') return [...eslabones, ...pendienteDe(resultado, variable)]

  if (via === 'directa') {
    eslabones.push({ texto: `Suma ${natural} sin codificar`, fuente: HOJA })
    return eslabones
  }
  const tabla = citarTabla(tablaA(resultado.grupo.id), resultado.grupo)
  if (codigo === 0) {
    eslabones.push({
      texto: 'Lista no lograda en cinco ensayos: código 0',
      fuente: 'Manual, cap. 4, «Ordenamiento alfabético de palabras» y figura 4-1',
    })
  } else {
    if (decision) eslabones.push({ texto: escribirDecision(decision), fuente: tabla })
    const texto = rango
      ? `${natural} está en la celda «${escribirRango(rango)}»: código ${codigo}`
      : `Código ${codigo}`
    eslabones.push({ texto, fuente: tabla })
  }
  return eslabones
}

function escribirEscalon({ min, max }: Escalon): string {
  if (min === null) return `${max} o menos`
  return max === null ? `${min} o más` : `${min} a ${max}`
}

function escribirNiveles(niveles: readonly Nivel[], escala: readonly Escalon[]): string {
  return niveles
    .map((nombre) => {
      const escalon = escala.find((candidato) => candidato.nivel === nombre)
      return escalon ? `${nombre} (${escribirEscalon(escalon)})` : nombre
    })
    .join(' o ')
}

function cadenaDeNorma(
  resultado: ResultadoConBaremo,
  { columna, estado, natural, normalizada, niveles, tabla, decision }: ResultadoDeColumna,
): Eslabon[] {
  if (natural === null) {
    const texto =
      estado === 'incompleta'
        ? 'Faltan puntuaciones. El manual no da una regla de prorrateo: no se normaliza'
        : 'Quedan decisiones pendientes: todavía no se normaliza'
    return [{ texto, fuente: NORMALIZADAS }]
  }
  if (!normalizada) {
    if (estado !== 'sin-valor') return pendienteDe(resultado, columna)
    return [{ texto: 'Decidiste dejarla sin puntuación normalizada', fuente: tabla }]
  }
  return [
    ...(decision ? [{ texto: escribirDecision(decision), fuente: tabla }] : []),
    {
      texto: `${natural} en la columna «${NOMBRE_COLUMNA[columna]}»: ${escribirNormalizada(normalizada)}`,
      fuente: tabla,
    },
    {
      texto: `Nivel: ${escribirNiveles(niveles, DATOS.clasificacion_totales)}`,
      fuente: NORMALIZADAS,
    },
  ]
}

/** Suma de una sección de la hoja de resumen. Vacío si falta algún sumando. */
function cadenaDeSeccion(sumandos: readonly Sumando[], seccion: Seccion): Eslabon[] {
  const propios = sumandos.filter(({ variable }) => VARIABLES[variable].seccion === seccion)
  if (propios.some(({ aporta }) => aporta === null)) return []
  const sumarVia = (via: Sumando['via']) =>
    propios.reduce((suma, sumando) => suma + (sumando.via === via ? (sumando.aporta ?? 0) : 0), 0)
  const codigos = sumarVia('codigo')
  const directas = sumarVia('directa')
  const cuenta = propios.some(({ via }) => via === 'directa')
    ? `${codigos} de los códigos + ${directas} de las naturales directas = ${codigos + directas}`
    : `${codigos}, la suma de sus códigos`
  return [{ texto: `${NOMBRE_SECCION[seccion]}: ${cuenta}`, fuente: HOJA }]
}

/** De la suma del área a su nivel. `seccion` es la que se quiere ver sumada. */
function cadenaDeColumna(
  resultado: ResultadoConBaremo,
  columna: Columna,
  seccion: Seccion | null,
): Eslabon[] {
  const { areas, total } = resultado
  if (columna === 'TOTAL') {
    const suma =
      total.natural === null
        ? []
        : [
            {
              texto: `${areas.OM.natural} + ${areas.PFA.natural} + ${areas.DL.natural} = ${total.natural}, con las naturales de las tres áreas`,
              fuente: NATURALES,
            },
          ]
    return [...suma, ...cadenaDeNorma(resultado, total)]
  }
  const area = areas[columna]
  const suma = seccion ? cadenaDeSeccion(area.sumandos, seccion) : []
  // La hoja de resumen parte el área dorsolateral en dos subtotales.
  if (columna === 'DL' && area.natural !== null) {
    suma.push({
      texto: `Dorsolateral: ${subtotal(area, 'MT')} de memoria de trabajo + ${subtotal(area, 'FE')} de funciones ejecutivas = ${area.natural}`,
      fuente: HOJA,
    })
  }
  return [...suma, ...cadenaDeNorma(resultado, area)]
}

/** Cadena completa de una puntuación: natural, celda, código, suma, normalizada y nivel. */
export function cadenaDe(
  resultado: ResultadoConBaremo,
  puntuacion: Variable | Seccion | Columna,
): Eslabon[] {
  if (!esVariable(puntuacion)) {
    if (puntuacion === 'MT' || puntuacion === 'FE') {
      return cadenaDeColumna(resultado, 'DL', puntuacion)
    }
    const seccion = puntuacion === 'OM' || puntuacion === 'PFA' ? puntuacion : null
    return cadenaDeColumna(resultado, puntuacion, seccion)
  }
  for (const area of ['OM', 'PFA', 'DL'] as const) {
    const sumando = resultado.areas[area].sumandos.find(({ variable }) => variable === puntuacion)
    if (sumando) {
      const { seccion } = VARIABLES[puntuacion]
      return [
        ...cadenaDeSumando(resultado, sumando),
        ...cadenaDeColumna(resultado, area, seccion),
      ]
    }
  }
  return [
    { texto: 'Esta puntuación no se pide en este grupo: no se suma', fuente: LISTA_DEL_GRUPO },
  ]
}

const AUSENCIAS_DEL_PERFIL: Partial<Record<FilaDePerfil['estado'], string>> = {
  'sin-registrar': 'Falta registrarla: todavía no se ubica',
  'no-aplicada': 'No aplicada: no se ubica en el perfil',
  imposible: 'El valor escrito no es posible: no se ubica',
  'sin-valor': 'Decidiste no ubicarla en el perfil',
}

/** Cadena de una puntuación en el perfil: natural, celda, nivel de 1 a 19 y clasificación. */
export function cadenaDePerfil(resultado: ResultadoConBaremo, variable: Variable): Eslabon[] {
  const fila = resultado.perfil.find((candidata) => candidata.variable === variable)
  if (!fila) {
    return [
      { texto: 'Esta puntuación no se pide en este grupo: no se ubica', fuente: LISTA_DEL_GRUPO },
    ]
  }
  const { estado, natural, nivel, niveles, celdas, motivo } = fila
  const tabla = citarTabla('del perfil', resultado.grupo)
  const registro =
    natural === null ? [] : [{ texto: `Puntuación natural: ${natural}`, fuente: REGISTRO }]
  const ausencia = AUSENCIAS_DEL_PERFIL[estado]
  if (ausencia) return [...registro, { texto: ausencia, fuente: REGISTRO }]
  if (estado === 'sin-celda') return [...registro, { texto: motivo ?? '', fuente: tabla }]

  const deEsta = ({ clase, puntuaciones }: DecisionPendiente) =>
    puntuaciones.includes(variable) && clase === (natural === null ? 'redondeo' : 'perfil')
  if (!nivel) {
    return [
      ...registro,
      ...resultado.pendientes
        .filter(deEsta)
        .map((decision) => ({ texto: escribirPendiente(decision), fuente: decision.tabla ?? NATURALES })),
    ]
  }

  const decision = resultado.tomadas.find(deEsta)
  const listadas = celdas.map(({ nivel: suyo, impreso }) => `«${impreso}» (nivel ${suyo})`)
  const ubicacion = decision
    ? escribirDecision(decision)
    : listadas.length === 0
      ? `${natural} queda más allá de la última celda impresa`
      : `${natural} está en ${listadas.length > 1 ? 'dos celdas: ' : 'la celda '}${listadas.join(' y ')}`
  return [
    ...registro,
    { texto: ubicacion, fuente: tabla },
    {
      texto: `Nivel del perfil ${escribirNivelPerfil(nivel)}: ${escribirNiveles(niveles, DATOS.clasificacion_perfil)}`,
      fuente: PERFIL,
    },
  ]
}
