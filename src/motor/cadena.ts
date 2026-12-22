import type { ResultadoConBaremo, ResultadoDeColumna, Sumando } from './calificar'
import { escribirNormalizada } from './clasificar'
import { citarTabla, DATOS, escribirRango, NOMBRE_COLUMNA, tablaA } from './datos'
import {
  ID_REDONDEO,
  type DecisionPendiente,
  type DecisionTomada,
  type Eleccion,
  type Origen,
} from './decisiones'
import type { Columna, Escalon } from './tipos'
import { esVariable, type Variable } from './variables'

/** Un paso de «¿De dónde sale este número?», con la fuente que lo respalda. */
export interface Eslabon {
  texto: string
  fuente: string
}

const REGISTRO = 'Registro de la evaluación'
const HOJA = 'Protocolo, hoja de resumen'
const NATURALES = 'Manual, cap. 4, «Cálculo de puntuaciones naturales»'
const NORMALIZADAS = 'Manual, cap. 4, «Cálculo de puntuaciones normalizadas»'

const AUSENCIAS: Partial<Record<Sumando['estado'], string>> = {
  'sin-registrar': 'Falta registrarla: el área queda incompleta',
  'no-aplicada': 'No aplicada: el área queda incompleta. No es un cero',
  imposible: 'El valor escrito no es posible: el área queda incompleta',
  'sin-valor': 'Decidiste dejarla sin código: el área queda incompleta',
}

const ORIGENES: Record<Origen, string> = {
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
  const eleccion = `${escribirEleccion(decision.eleccion)} (${ORIGENES[decision.origen]})`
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
  const nivel = niveles
    .map((nombre) => {
      const escalon = DATOS.clasificacion_totales.find((candidato) => candidato.nivel === nombre)
      return escalon ? `${nombre} (${escribirEscalon(escalon)})` : nombre
    })
    .join(' o ')
  return [
    ...(decision ? [{ texto: escribirDecision(decision), fuente: tabla }] : []),
    {
      texto: `${natural} en la columna «${NOMBRE_COLUMNA[columna]}»: ${escribirNormalizada(normalizada)}`,
      fuente: tabla,
    },
    { texto: `Nivel: ${nivel}`, fuente: NORMALIZADAS },
  ]
}

function cadenaDeColumna(resultado: ResultadoConBaremo, columna: Columna): Eslabon[] {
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
  const sumarVia = (via: Sumando['via']) =>
    area.sumandos.reduce((suma, sumando) => suma + (sumando.via === via ? sumando.aporta ?? 0 : 0), 0)
  const suma =
    area.natural === null
      ? []
      : [
          {
            texto: `${NOMBRE_COLUMNA[columna]}: ${sumarVia('codigo')} de los códigos + ${sumarVia('directa')} de las naturales directas = ${area.natural}`,
            fuente: HOJA,
          },
        ]
  return [...suma, ...cadenaDeNorma(resultado, area)]
}

/** Cadena completa de una puntuación: natural, celda, código, suma, normalizada y nivel. */
export function cadenaDe(
  resultado: ResultadoConBaremo,
  puntuacion: Variable | Columna,
): Eslabon[] {
  if (!esVariable(puntuacion)) return cadenaDeColumna(resultado, puntuacion)
  for (const area of ['OM', 'PFA', 'DL'] as const) {
    const sumando = resultado.areas[area].sumandos.find(({ variable }) => variable === puntuacion)
    if (sumando) {
      return [...cadenaDeSumando(resultado, sumando), ...cadenaDeColumna(resultado, area)]
    }
  }
  return [
    {
      texto: 'Esta puntuación no se pide en este grupo: no se suma',
      fuente: 'Lista de sumandos del grupo en banfe2_datos.json',
    },
  ]
}
