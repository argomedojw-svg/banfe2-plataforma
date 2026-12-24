/**
 * Las reglas de interpretación, todas aquí para poder revisarlas de una vez.
 *
 * Cada una dice cuándo habla, qué escribe y de dónde sale. Van de lo general a lo particular:
 * validez, total, áreas, perfil, análisis cualitativo e hipótesis. Ninguna da un diagnóstico, una
 * causa ni un tratamiento: el rendimiento «es compatible con», nunca «tiene daño en».
 */
import { AREAS, FUENTE_DE_AREAS } from '../contenido/areas'
import { nombrarPuntuacion, nombrarTarea, SUBPRUEBAS } from '../contenido/subpruebas'
import { NOTA_DIDACTICA, type Fuente } from '../contenido/tipos'
import { casillasDeJuego, marcasDeStroop } from '../detalle/calcular'
import { correccionesDe } from '../detalle/registro'
import type { IdDeApartado } from '../informe/borrador'
import {
  calificarSenalamiento,
  calificarStroop,
  clasificarTotal,
  describirGrupo,
  escribirNormalizada,
  minimoDeHanoi,
  NOMBRE_COLUMNA,
  normalizar,
  sensibilidad,
  tablaB,
  type Columna,
  type Natural,
  type Nivel,
  type ResultadoConBaremo,
  type ResultadoDeColumna,
  type Variable,
} from '../motor'
import { explicarFalta } from '../ui/resumen'
import {
  conMayuscula,
  conMinuscula,
  contar,
  enumerar,
  escribirDia,
  escribirNumero,
} from '../ui/textos'
import {
  conNivel,
  esBaja,
  estaBien,
  listar,
  lugar,
  nombrarSuelta,
  porSubprueba,
  puntuacion,
  type Hechos,
  type Puntuacion,
} from './hechos'

/** Lo que se anotó al aplicar y al calificar. No es teoría ni interpretación. */
export const REGISTRO = 'Registro de la evaluación'

/** Un párrafo. Lo que no sigue a la fuente de su regla se marca como nota didáctica. */
type Dicho = string | { nota: string }

export interface ReglaDeInterpretacion {
  readonly id: string
  readonly apartado: IdDeApartado | 'advertencias'
  /** Cuándo habla, para revisarla sin leer el código. */
  readonly cuando: string
  /** Una regla sin fuente ni etiqueta no compila. */
  readonly fuente: Fuente | typeof NOTA_DIDACTICA | typeof REGISTRO
  /** `null`: no tiene nada que decir de esta evaluación. */
  readonly decir: (hechos: Hechos) => Dicho | readonly Dicho[] | null
}

const manual = (capitulo: 1 | 2 | 3 | 4, seccion: string, parte?: string): Fuente => ({
  obra: 'manual',
  capitulo,
  seccion,
  ...(parte && { parte }),
})

const descripcion = (parte: string) => manual(2, 'Descripción de las pruebas', parte)
const TABLA_B: Fuente = { obra: 'manual', capitulo: 'B', seccion: 'tabla de su grupo' }
const PERFIL: Fuente = { obra: 'perfiles', seccion: 'columnas externas y bandas' }

/** Las viñetas de un párrafo, una por línea. */
const enLista = (titulo: string, puntos: readonly string[]) =>
  [titulo, ...puntos.map((punto) => `– ${punto}`)].join('\n')

/** Lo que alguien escribió, en una sola línea. */
const enLinea = (texto: string) => texto.trim().replace(/\s+/g, ' ')

const conPunto = (texto: string) => (/[.!?…]$/.test(texto) ? texto : `${texto}.`)

const naturalDe = (hechos: Hechos, variable: Variable) => puntuacion(hechos, variable)?.natural ?? null

// ---------------------------------------------------------------------------------------------
// Qué mide cada puntuación. El manual lo dice por subprueba (cap. 2, «Estructura» y tabla 2-1).
// ---------------------------------------------------------------------------------------------

export interface Proceso {
  readonly nombre: string
  /** «El rendimiento es compatible con…» */
  readonly dificultad: string
  readonly puntuaciones: readonly Variable[]
  /** Qué habría que averiguar antes de sostenerlo. Es nota didáctica. */
  readonly falta: string
}

export const PROCESOS: readonly Proceso[] = [
  {
    nombre: 'Control inhibitorio y seguimiento de reglas',
    dificultad: 'una dificultad para frenar respuestas automáticas y respetar límites',
    puntuaciones: [
      'laberintos_atravesar',
      'stroopA_aciertos',
      'stroopA_errores_stroop',
      'stroopB_aciertos',
      'stroopB_errores_stroop',
    ],
    falta:
      'si distingue bien los colores y lee con soltura, porque de eso depende Stroop, y si en su vida diaria actúa antes de pensar',
  },
  {
    nombre: 'Riesgo y beneficio',
    dificultad: 'una dificultad para dejar las elecciones que dan más y castigan más',
    puntuaciones: ['juego_puntuacion_total', 'juego_riesgo_pct'],
    falta: 'si entendió que había castigos, y cómo decide fuera de la prueba cuando arriesga algo',
  },
  {
    nombre: 'Memoria de trabajo',
    dificultad: 'una dificultad para retener información mientras la usa o la ordena',
    puntuaciones: [
      'senalamiento_perseveraciones',
      'senalamiento_aciertos',
      'ordenamiento_1',
      'ordenamiento_2',
      'ordenamiento_3',
      'visoespacial_secuencia_maxima',
      'visoespacial_perseveraciones',
      'visoespacial_errores_orden',
    ],
    falta:
      'si oye y ve bien, y cómo rinde en atención y en memoria inmediata cuando no hay que ordenar nada',
  },
  {
    nombre: 'Secuenciación inversa',
    dificultad: 'una dificultad para mantener una serie de cálculos en orden',
    puntuaciones: ['resta40_aciertos', 'resta100_aciertos', 'suma_aciertos'],
    falta: 'con qué soltura calcula: sin ella, estas tareas miden aritmética antes que control',
  },
  {
    nombre: 'Flexibilidad mental',
    dificultad: 'una dificultad para cambiar de criterio cuando el anterior deja de servir',
    puntuaciones: ['cartas_aciertos', 'cartas_perseveraciones', 'cartas_perseveraciones_diferidas'],
    falta:
      'si entendió que tenía que descubrir el criterio, y cómo se adapta en su vida diaria cuando cambian los planes',
  },
  {
    nombre: 'Planeación',
    dificultad: 'una dificultad para anticipar los pasos antes de actuar',
    puntuaciones: ['laberintos_sin_salida', 'hanoi3_movimientos', 'hanoi4_movimientos'],
    falta: 'si empezó a mover sin mirar antes, y cómo organiza en su vida las tareas de varios pasos',
  },
  {
    nombre: 'Fluidez y productividad',
    dificultad: 'una dificultad para producir muchas respuestas distintas en un tiempo límite',
    puntuaciones: [
      'fluidez_aciertos',
      'fluidez_perseveraciones',
      'semantica_total_categorias',
      'semantica_promedio_animales',
      'semantica_puntuacion_total',
    ],
    falta:
      'su vocabulario y su nivel de lectura, y si se quedaba en silencio por no encontrar palabras o por no buscarlas',
  },
  {
    nombre: 'Actitud abstracta y sentido figurado',
    dificultad: 'una dificultad para pensar en abstracto y captar el sentido figurado',
    puntuaciones: ['semantica_abstractas', 'refranes_aciertos'],
    falta: 'si conocía esos refranes: dependen de la cultura y de la escolaridad',
  },
  {
    nombre: 'Metamemoria',
    dificultad: 'una dificultad para juzgar cuánto va a recordar',
    puntuaciones: ['metamemoria_pos', 'metamemoria_neg'],
    falta: 'si la memoria en sí está conservada: quien recuerda poco también falla al predecir',
  },
]

/** El tiempo de cada tarea y todas las puntuaciones que dicen si la hizo bien. */
export const RITMO: readonly { tiempo: Variable; precision: readonly Variable[] }[] = [
  { tiempo: 'laberintos_tiempo', precision: ['laberintos_atravesar', 'laberintos_sin_salida'] },
  {
    tiempo: 'senalamiento_tiempo',
    precision: ['senalamiento_aciertos', 'senalamiento_perseveraciones'],
  },
  { tiempo: 'resta40_tiempo', precision: ['resta40_aciertos'] },
  { tiempo: 'resta100_tiempo', precision: ['resta100_aciertos'] },
  { tiempo: 'suma_tiempo', precision: ['suma_aciertos'] },
  {
    tiempo: 'cartas_tiempo',
    precision: [
      'cartas_aciertos',
      'cartas_perseveraciones',
      'cartas_perseveraciones_diferidas',
      'cartas_mantenimiento',
    ],
  },
  { tiempo: 'stroopA_tiempo', precision: ['stroopA_aciertos', 'stroopA_errores_stroop'] },
  { tiempo: 'refranes_tiempo', precision: ['refranes_aciertos'] },
  { tiempo: 'hanoi3_tiempo', precision: ['hanoi3_movimientos'] },
  { tiempo: 'hanoi4_tiempo', precision: ['hanoi4_movimientos'] },
  { tiempo: 'stroopB_tiempo', precision: ['stroopB_aciertos', 'stroopB_errores_stroop'] },
]

/** Las que no se cargan a ningún proceso: el manual las cuenta, pero no dice cuál miden. */
export const SIN_PROCESO: readonly Variable[] = ['cartas_mantenimiento']

// ---------------------------------------------------------------------------------------------
// Pruebas aplicadas
// ---------------------------------------------------------------------------------------------

/** Subpruebas de las que no se aplicó nada, y puntuaciones sueltas que tampoco. */
function ausentes({ perfil }: Hechos, estado: 'no-aplicada' | 'sin-registrar'): string[] {
  return porSubprueba(perfil.filter((una) => una.estado === estado)).map(({ subprueba, suyas }) => {
    const todas = perfil.filter((una) => una.subprueba === subprueba)
    return suyas.length === todas.length
      ? subprueba.nombre
      : `${subprueba.nombre} (${enumerar(suyas.map(({ variable }) => conMinuscula(nombrarPuntuacion(variable).split('. ').at(-1)!)))})`
  })
}

const PRUEBAS: readonly ReglaDeInterpretacion[] = [
  {
    id: 'pruebas.bateria',
    apartado: 'pruebas',
    cuando: 'Siempre.',
    fuente: REGISTRO,
    decir: ({ baremo, perfil }) => {
      const nombre = 'Batería Neuropsicológica de Funciones Ejecutivas y Lóbulos Frontales-2 (BANFE-2)'
      if (!baremo) return `${nombre}.`
      const cuantas = porSubprueba(perfil).length
      return `${nombre}: las ${cuantas} subpruebas que corresponden a su grupo, ${describirGrupo(baremo.grupo)}.`
    },
  },
  {
    id: 'pruebas.no-aplicadas',
    apartado: 'pruebas',
    cuando: 'Alguna puntuación se marcó como no aplicada, el 999 del manual.',
    fuente: REGISTRO,
    decir: (hechos) => {
      const suyas = ausentes(hechos, 'no-aplicada')
      return suyas.length > 0 ? `No se aplicó: ${enumerar(suyas)}.` : null
    },
  },
  {
    id: 'pruebas.duracion',
    apartado: 'pruebas',
    cuando: 'Se aplicó desde el módulo Aplicar y no queda ninguna sesión abierta.',
    fuente: REGISTRO,
    decir: ({ evaluacion: { aplicacion } }) => {
      const cerradas = aplicacion.sesiones.flatMap(({ desde, hasta }) => (hasta ? [{ desde, hasta }] : []))
      if (cerradas.length === 0 || cerradas.length < aplicacion.sesiones.length) return null
      const minutos = Math.round(
        cerradas.reduce((suma, { desde, hasta }) => suma + Date.parse(hasta) - Date.parse(desde), 0) /
          60_000,
      )
      if (minutos === 0) return null
      const pausas = cerradas.length - 1
      return `La aplicación duró ${contar(minutos, 'minuto', 'minutos')}${pausas > 0 ? `, sin contar ${contar(pausas, 'pausa', 'pausas')}` : ''}.`
    },
  },
]

// ---------------------------------------------------------------------------------------------
// 1. Validez de la aplicación
// ---------------------------------------------------------------------------------------------

/** Los días en que se aplicó, según el reloj del equipo. */
const diasDe = ({ evaluacion: { aplicacion } }: Hechos) => [
  ...new Set(aplicacion.sesiones.map(({ desde }) => new Date(desde).toLocaleDateString('sv'))),
]

const escribirNatural = (natural: Natural | null, siFalta: string) =>
  natural === null ? siFalta : natural === 'no-aplicada' ? 'no aplicada' : escribirNumero(natural)

const VALIDEZ: readonly ReglaDeInterpretacion[] = [
  {
    id: 'validez.sin-baremo',
    apartado: 'validez',
    cuando: 'La persona queda fuera de los once grupos normativos.',
    fuente: manual(3, 'Características de la muestra'),
    decir: ({ resultado }) =>
      resultado.tipo === 'con-baremo'
        ? null
        : `${resultado.motivo}. Las puntuaciones naturales se describen, pero no se normalizan ni se comparan con el grupo más cercano.`,
  },
  {
    id: 'validez.incidencias',
    apartado: 'validez',
    cuando: 'Siempre: cita lo que afectó a toda la aplicación o dice que no consta nada.',
    fuente: REGISTRO,
    decir: ({ evaluacion: { aplicacion } }) =>
      aplicacion.incidencias.trim()
        ? `Durante la aplicación se anotó: «${enLinea(aplicacion.incidencias)}».`
        : 'No consta ninguna incidencia durante la aplicación.',
  },
  {
    id: 'validez.dias',
    apartado: 'validez',
    cuando: 'Se aplicó en días distintos.',
    fuente: REGISTRO,
    decir: (hechos) => {
      const dias = diasDe(hechos)
      if (dias.length < 2) return null
      return [
        `Se aplicó en ${dias.length} días: ${enumerar(dias.map((dia) => escribirDia(dia)))}.`,
        {
          nota: 'El manual no indica si la batería se puede repartir en varios días. El sueño y el ánimo cambian de uno a otro.',
        },
      ]
    },
  },
  {
    id: 'validez.faltan',
    apartado: 'validez',
    cuando: 'Falta alguna puntuación de las que pide su grupo.',
    fuente: manual(4, 'Criterios de aplicación'),
    decir: (hechos) => {
      const [sinAplicar, sinRegistrar] = [
        ausentes(hechos, 'no-aplicada'),
        ausentes(hechos, 'sin-registrar'),
      ]
      if (!hechos.baremo || sinAplicar.length + sinRegistrar.length === 0) return null
      const { areas } = hechos.baremo
      const sinTotal = AREAS.filter(({ id }) => areas[id].estado === 'incompleta').map(({ nombre }) =>
        conMinuscula(nombre),
      )
      return [
        [
          sinAplicar.length > 0 && `No se aplicó: ${enumerar(sinAplicar)}.`,
          sinRegistrar.length > 0 && `Sin registrar: ${enumerar(sinRegistrar)}.`,
          'Faltar no es lo mismo que sacar cero.',
        ]
          .filter(Boolean)
          .join(' '),
        {
          nota: `El manual no da una regla para completar la suma. ${sinTotal.length === 1 ? 'El área' : 'Las áreas'} ${enumerar(sinTotal)} y el total de la batería ${sinTotal.length === 0 ? 'queda' : 'quedan'} sin normalizar.`,
        },
      ]
    },
  },
  {
    id: 'validez.avisos',
    apartado: 'validez',
    cuando: 'Algún valor no puede ser, es improbable o no encaja con otro.',
    fuente: REGISTRO,
    decir: ({ resultado }) => {
      const suyos = resultado.avisos.filter(({ clase }) =>
        ['imposible', 'improbable', 'incoherencia'].includes(clase),
      )
      if (suyos.length === 0) return null
      return enLista(
        'Valores por revisar antes de leer el resultado:',
        suyos.map(({ texto, fuente }) => `${texto}. (${fuente})`),
      )
    },
  },
  {
    id: 'validez.pendientes',
    apartado: 'validez',
    cuando: 'Queda alguna decisión por tomar.',
    fuente: REGISTRO,
    decir: ({ baremo }) => {
      const cuantas = baremo?.pendientes.length ?? 0
      if (cuantas === 0) return null
      return `${cuantas === 1 ? 'Queda' : 'Quedan'} ${contar(cuantas, 'decisión', 'decisiones')} por tomar sobre lo que las tablas no resuelven. Lo que depende de ${cuantas === 1 ? 'ella' : 'ellas'} no está cerrado.`
    },
  },
  {
    id: 'validez.decisiones',
    apartado: 'validez',
    cuando: 'Se tomó alguna decisión ante una errata, una celda en blanco o un 0.5 exacto.',
    fuente: REGISTRO,
    decir: ({ baremo }) => {
      const tomadas = baremo?.tomadas ?? []
      if (tomadas.length === 0) return null
      return enLista(
        'Decisiones de quien califica, donde las tablas no resuelven:',
        tomadas.map(({ clase, puntuaciones, valor, tabla, impreso, propuesto, motivo, eleccion }) => {
          const de = enumerar(
            puntuaciones.map((una) =>
              una in NOMBRE_COLUMNA ? NOMBRE_COLUMNA[una as Columna] : nombrarPuntuacion(una as Variable),
            ),
          )
          if (clase === 'redondeo') {
            return `0.5 exacto en ${de}: ${eleccion === 'sube' ? 'se subió' : 'se bajó'}.`
          }
          const elegido =
            eleccion === 'sin-valor'
              ? 'se dejó sin valor'
              : eleccion === 'fuera-de-tabla'
                ? 'se tomó como fuera de la tabla'
                : `se usó ${eleccion}`
          const propuesta = propuesto === null ? '' : ` Propuesto: «${propuesto}».`
          return `${de}, valor ${escribirNumero(valor)}: ${elegido}. ${tabla ?? 'Tabla'}, impreso: «${impreso}».${propuesta} Motivo: ${conMinuscula(motivo).replace(/\.$/, '')}.`
        }),
      )
    },
  },
  {
    id: 'validez.a-mano',
    apartado: 'validez',
    cuando: 'Alguna puntuación escrita a mano no es la que da su hoja detallada.',
    fuente: REGISTRO,
    decir: ({ evaluacion }) => {
      const suyas = correccionesDe(evaluacion)
      if (suyas.length === 0) return null
      return enLista(
        'Puntuaciones escritas a mano, distintas de las que da su hoja detallada:',
        suyas.map(
          ({ variable, escrita, hoja }) =>
            `${nombrarPuntuacion(variable)}: cuenta ${escribirNatural(escrita, 'en blanco')}; la hoja da ${escribirNatural('natural' in hoja ? hoja.natural : null, 'un dato incompleto')}.`,
        ),
      )
    },
  },
  {
    id: 'validez.conclusion',
    apartado: 'validez',
    cuando: 'Siempre: resume si lo anterior limita la lectura.',
    fuente: NOTA_DIDACTICA,
    decir: ({ baremo, resultado, evaluacion: { aplicacion } }) => {
      if (!baremo) return null
      const { areas, total, cerrable } = baremo
      const sinNormalizar = [areas.OM, areas.PFA, areas.DL, total].some((una) => !una.normalizada)
      const dudosos = resultado.avisos.some(
        ({ clase }) => clase === 'improbable' || clase === 'incoherencia',
      )
      const limites = [
        (sinNormalizar || !cerrable) &&
          'La lectura que sigue es parcial: vale para lo que está completo.',
        dudosos && 'Hay valores por revisar: si alguno cambia, cambia la lectura.',
        aplicacion.incidencias.trim() &&
          'Lo que se anotó pudo bajar el rendimiento: los resultados se leen con reserva.',
      ].filter(Boolean)
      return limites.join(' ') || 'Nada de lo registrado impide leer los resultados.'
    },
  },
]

// ---------------------------------------------------------------------------------------------
// 2. Total de la batería
// ---------------------------------------------------------------------------------------------

/** Por qué no hay normalizada, dicho para un informe. */
function porQueFalta(baremo: ResultadoConBaremo, columna: ResultadoDeColumna): string {
  if (columna.estado === 'pendiente') return 'Queda una decisión por tomar'
  if (columna.estado === 'sin-valor') return 'Quien califica la dejó en blanco ante una errata'
  return explicarFalta(baremo, columna)
}

const nombrarNiveles = ({ niveles }: Pick<ResultadoDeColumna, 'niveles'>) =>
  niveles.map((nivel) => `«${nivel}»`).join(' o ')

/** «57 (natural 364)», «por debajo de 45 (natural 201)» */
const situar = ({ normalizada, natural }: ResultadoDeColumna) =>
  `${escribirNormalizada(normalizada!)} (natural ${natural})`

const DE = 15

/** «a 2.9 desviaciones estándar por debajo de la media de su grupo» */
function distancia(valor: number): string {
  const desvios = Math.round((Math.abs(valor - 100) / DE) * 10) / 10
  if (desvios <= 0.2) return 'prácticamente en la media de su grupo'
  const cuantas = `${desvios} ${desvios === 1 ? 'desviación estándar' : 'desviaciones estándar'}`
  return `a ${cuantas} por ${valor < 100 ? 'debajo' : 'encima'} de la media de su grupo`
}

/** Si con un punto natural más o menos cambiaría el nombre del nivel. */
function alBorde({ baremo }: Hechos, columna: Columna): string | null {
  const suya = columna === 'TOTAL' ? baremo?.total : baremo?.areas[columna]
  if (!baremo || !suya || suya.natural === null || suya.normalizada?.tipo !== 'exacta') return null
  const { natural, niveles } = suya
  const otros = ([-1, 1] as const).flatMap((paso) => {
    const vecina = normalizar(baremo.grupo, columna, natural + paso, {})
    if (vecina.estado !== 'normalizada' || vecina.normalizada.tipo !== 'exacta') return []
    const suyos = clasificarTotal(vecina.normalizada)
    if (suyos.join() === niveles.join()) return []
    return `con un punto natural ${paso < 0 ? 'menos' : 'más'} sería ${vecina.normalizada.valor}, ${nombrarNiveles({ niveles: suyos })}`
  })
  return otros.length > 0 ? enumerar(otros) : null
}

const TOTAL: readonly ReglaDeInterpretacion[] = [
  {
    id: 'total.sin-normalizar',
    apartado: 'total',
    cuando: 'El total no tiene puntuación normalizada.',
    fuente: REGISTRO,
    decir: ({ baremo }) =>
      baremo && !baremo.total.normalizada
        ? `El total de la batería no se normaliza. ${porQueFalta(baremo, baremo.total)}.`
        : null,
  },
  {
    id: 'total.nivel',
    apartado: 'total',
    cuando: 'El total tiene puntuación normalizada.',
    fuente: manual(4, 'Cálculo de puntuaciones normalizadas'),
    decir: ({ baremo }) => {
      if (!baremo?.total.normalizada) return null
      const { total } = baremo
      const { normalizada } = baremo.total
      const lejos = normalizada.tipo === 'exacta' ? ` Está ${distancia(normalizada.valor)}.` : ''
      return `El total de la batería ${normalizada.tipo === 'exacta' ? 'es' : 'queda'} ${situar(total)}, nivel ${nombrarNiveles(total)} en la clasificación del manual.${lejos}`
    },
  },
  {
    id: 'total.borde',
    apartado: 'total',
    cuando: 'Un punto natural más o menos cambiaría el nivel del total.',
    fuente: TABLA_B,
    decir: (hechos) => {
      const otros = alBorde(hechos, 'TOTAL')
      return otros && `Está en el borde de su nivel: ${otros}. El número dice más que el nombre.`
    },
  },
  {
    id: 'total.desigual',
    apartado: 'total',
    cuando: 'Las tres áreas tienen nivel y no es el mismo.',
    fuente: NOTA_DIDACTICA,
    decir: ({ baremo }) => {
      if (!baremo?.total.normalizada) return null
      const suyos = AREAS.map(({ id }) => nombrarNiveles(baremo.areas[id]))
      if (suyos.includes('') || new Set(suyos).size === 1) return null
      return 'Las áreas no quedan en el mismo nivel. El total las suma y no describe a ninguna: se leen por separado.'
    },
  },
]

// ---------------------------------------------------------------------------------------------
// 3. Las tres áreas
// ---------------------------------------------------------------------------------------------

/** «El rendimiento es compatible con…», según el nivel del área. */
const COMPATIBLE_CON: Record<Nivel, string> = {
  'Normal alto': 'un funcionamiento por encima de la media de su grupo',
  Normal: 'lo esperado para su grupo',
  'Alteración leve-moderada': 'dificultades leves a moderadas',
  'Alteración severa': 'dificultades importantes',
}

const REGLAS_DE_AREAS: readonly ReglaDeInterpretacion[] = [
  {
    id: 'areas.nivel',
    apartado: 'areas',
    cuando: 'Un párrafo por área: qué evalúa, qué nivel obtuvo y con qué es compatible.',
    fuente: FUENTE_DE_AREAS,
    decir: ({ baremo }) =>
      baremo &&
      AREAS.map(({ id, nombre, evalua }) => {
        const suya = baremo.areas[id]
        const mide = `Evalúa: ${conMinuscula(evalua)}`
        if (!suya.normalizada) {
          return `${nombre}, sin puntuación normalizada. ${porQueFalta(baremo, suya)}. ${mide}`
        }
        return `${nombre}: ${situar(suya)}, nivel ${nombrarNiveles(suya)}. ${mide} En estas tareas, el rendimiento es compatible con ${suya.niveles.map((nivel) => COMPATIBLE_CON[nivel]).join(' o con ')}.`
      }),
  },
  {
    id: 'areas.borde',
    apartado: 'areas',
    cuando: 'Un punto natural más o menos cambiaría el nivel de un área.',
    fuente: TABLA_B,
    decir: (hechos) => {
      const suyos = AREAS.flatMap(({ id, nombre }) => {
        const otros = alBorde(hechos, id)
        return otros ? [`${nombre}: ${otros}.`] : []
      })
      if (suyos.length === 0) return null
      return enLista(
        `${suyos.length === 1 ? 'Un área está' : `${suyos.length} áreas están`} en el borde de su nivel. El número dice más que el nombre:`,
        suyos,
      )
    },
  },
  {
    id: 'areas.distancia',
    apartado: 'areas',
    cuando: 'Entre el área más alta y la más baja hay 15 puntos o más, una desviación estándar.',
    fuente: NOTA_DIDACTICA,
    decir: ({ baremo }) => {
      const suyas = AREAS.flatMap(({ id, nombre }) => {
        const normalizada = baremo?.areas[id].normalizada
        return normalizada?.tipo === 'exacta' ? [{ nombre, valor: normalizada.valor }] : []
      }).sort((a, b) => a.valor - b.valor)
      const [baja, alta] = [suyas[0], suyas.at(-1)]
      if (!baja || !alta || alta.valor - baja.valor < DE) return null
      return `Entre ${conMinuscula(alta.nombre)} (${alta.valor}) y ${conMinuscula(baja.nombre)} (${baja.valor}) hay ${alta.valor - baja.valor} puntos. El manual no indica desde cuánto una diferencia entre áreas deja de ser casual.`
    },
  },
  {
    id: 'areas.stroop',
    apartado: 'areas',
    cuando: 'Los aciertos de Stroop son la mitad o más de la suma orbitomedial.',
    fuente: NOTA_DIDACTICA,
    decir: ({ baremo }) => {
      const area = baremo?.areas.OM
      if (!area?.natural || !area.normalizada) return null
      const suyos = area.sumandos
        .filter(({ via }) => via === 'directa')
        .reduce((suma, { aporta }) => suma + (aporta ?? 0), 0)
      if (suyos < area.natural / 2) return null
      return `${suyos} de los ${area.natural} puntos naturales del área orbitomedial son aciertos de Stroop. El área describe sobre todo cómo le fue en esa tarea.`
    },
  },
  {
    id: 'areas.compartidas',
    apartado: 'areas',
    cuando: 'Una subprueba que suma en dos áreas tiene puntuaciones bajas en las dos.',
    fuente: NOTA_DIDACTICA,
    decir: ({ baremo, perfil }) => {
      if (!baremo) return null
      const suyas = porSubprueba(perfil.filter(esBaja)).flatMap(({ subprueba, suyas: bajas }) => {
        const areas = AREAS.filter(({ id }) =>
          baremo.areas[id].sumandos.some(({ variable }) =>
            bajas.some((una) => una.variable === variable),
          ),
        )
        return areas.length > 1
          ? [`${subprueba.nombre} (${enumerar(areas.map(({ nombre }) => conMinuscula(nombre)))})`]
          : []
      })
      if (suyas.length === 0) return null
      return `${enumerar(suyas)} ${suyas.length === 1 ? 'baja' : 'bajan'} dos áreas a la vez. Es la misma tarea contada dos veces, no dos pruebas independientes.`
    },
  },
]

// ---------------------------------------------------------------------------------------------
// 4. Subpruebas fuertes y débiles
// ---------------------------------------------------------------------------------------------

/** Con media 10 y desviación 3, lo que la curva normal deja por debajo de 6.5. */
const BAJAS_ESPERABLES = 0.12

/** Las subpruebas con algo ubicado en el perfil, según cuántas de sus puntuaciones son bajas. */
function repartirPerfil({ perfil }: Hechos) {
  const grupos = porSubprueba(perfil.filter((una) => una.lugar !== null)).map(
    ({ subprueba, suyas }) => ({
      subprueba,
      bajas: suyas.filter(esBaja),
      altas: suyas.filter((una) => una.lugar === 'alta'),
      cuantas: suyas.length,
    }),
  )
  const debiles = grupos.filter(({ bajas, cuantas }) => bajas.length > cuantas / 2)
  const conAlguna = grupos.filter((uno) => uno.bajas.length > 0 && !debiles.includes(uno))
  const fuertes = grupos.filter(({ bajas, altas }) => bajas.length === 0 && altas.length > 0)
  const resto = grupos.filter((uno) => uno.bajas.length === 0 && !fuertes.includes(uno))
  return { debiles, conAlguna, fuertes, resto }
}

const REGLAS_DE_PERFIL: readonly ReglaDeInterpretacion[] = [
  {
    id: 'perfil.debiles',
    apartado: 'perfil',
    cuando: 'Más de la mitad de las puntuaciones de una subprueba es baja: 6 o menos en el perfil.',
    fuente: PERFIL,
    decir: (hechos) => {
      const { debiles } = repartirPerfil(hechos)
      if (debiles.length === 0) return null
      return enLista(
        'Más débiles, con más de la mitad de sus puntuaciones bajas (entre paréntesis, el nivel del perfil, de 1 a 19):',
        debiles.map(({ subprueba, bajas }) => `${subprueba.nombre}: ${conNivel(bajas)}.`),
      )
    },
  },
  {
    id: 'perfil.con-alguna',
    apartado: 'perfil',
    cuando: 'Una subprueba tiene alguna puntuación baja, sin pasar de la mitad.',
    fuente: PERFIL,
    decir: (hechos) => {
      const { conAlguna } = repartirPerfil(hechos)
      if (conAlguna.length === 0) return null
      return enLista(
        'Con alguna puntuación baja:',
        conAlguna.map(({ subprueba, bajas }) => `${subprueba.nombre}: ${conNivel(bajas)}.`),
      )
    },
  },
  {
    id: 'perfil.fuertes',
    apartado: 'perfil',
    cuando: 'Una subprueba no tiene ninguna baja y sí alguna en 14 o más.',
    fuente: PERFIL,
    decir: (hechos) => {
      const { fuertes } = repartirPerfil(hechos)
      if (fuertes.length === 0) return null
      return enLista(
        'Más fuertes, sin ninguna baja y con alguna en 14 o más:',
        fuertes.map(({ subprueba, altas }) => `${subprueba.nombre}: ${conNivel(altas)}.`),
      )
    },
  },
  {
    id: 'perfil.resto',
    apartado: 'perfil',
    cuando: 'Todas las puntuaciones ubicadas de una subprueba están entre 7 y 13.',
    fuente: PERFIL,
    decir: (hechos) => {
      const { resto } = repartirPerfil(hechos)
      return resto.length > 0
        ? `En el nivel normal: ${enumerar(resto.map(({ subprueba }) => subprueba.nombre))}.`
        : null
    },
  },
  {
    id: 'perfil.sin-lugar',
    apartado: 'perfil',
    cuando: 'Una puntuación registrada no se pudo ubicar, o cae a los dos lados del 6 y el 7.',
    fuente: REGISTRO,
    decir: ({ perfil }) => {
      const suyas = perfil.filter(
        ({ natural, lugar: suyo }) => natural !== null && (suyo === null || suyo === 'dudosa'),
      )
      return suyas.length > 0 ? `Sin un lugar claro en el perfil: ${listar(suyas)}.` : null
    },
  },
  {
    id: 'perfil.esperables',
    apartado: 'perfil',
    cuando: 'Hay diez puntuaciones ubicadas o más: cuántas bajas tendría una persona sana.',
    fuente: NOTA_DIDACTICA,
    decir: ({ perfil }) => {
      const ubicadas = perfil.filter((una) => una.ubicada)
      if (ubicadas.length < 10) return null
      const bajas = ubicadas.filter(esBaja).length
      return `De ${ubicadas.length} puntuaciones con nivel, ${bajas} ${bajas === 1 ? 'está' : 'están'} en 6 o menos. Si siguieran la curva normal, una persona sana tendría unas ${Math.round(ubicadas.length * BAJAS_ESPERABLES)}. Una baja suelta dice poco; varias del mismo proceso, más.`
    },
  },
]

// ---------------------------------------------------------------------------------------------
// 5. Análisis cualitativo: tipos de error, velocidad frente a precisión y observaciones
// ---------------------------------------------------------------------------------------------

const ERRORES_DE_CARTAS: readonly { variable: Variable; uno: string; varios: string; que: string }[] = [
  {
    variable: 'cartas_perseveraciones',
    uno: 'perseveración',
    varios: 'perseveraciones',
    que: 'repite enseguida el criterio que se le acaba de marcar como incorrecto',
  },
  {
    variable: 'cartas_perseveraciones_diferidas',
    uno: 'perseveración diferida',
    varios: 'perseveraciones diferidas',
    que: 'vuelve a un criterio equivocado de alguno de los cuatro intentos anteriores',
  },
  {
    variable: 'cartas_mantenimiento',
    uno: 'error de mantenimiento',
    varios: 'errores de mantenimiento',
    que: 'deja un criterio que funcionaba, después de tres aciertos seguidos o más',
  },
]

const PERSEVERACIONES: readonly Variable[] = [
  'senalamiento_perseveraciones',
  'cartas_perseveraciones',
  'cartas_perseveraciones_diferidas',
  'fluidez_perseveraciones',
  'visoespacial_perseveraciones',
]

/** Las tareas con tiempo, según si tardó más que su grupo y si falló más. */
function ritmoDe(hechos: Hechos, como: { lento: boolean; preciso: boolean }): string[] {
  return RITMO.filter(({ tiempo, precision }) => {
    const suTiempo = puntuacion(hechos, tiempo)
    const suyas = precision.flatMap((una) => puntuacion(hechos, una) ?? [])
    if (!suTiempo || suyas.length === 0) return false
    const cumpleTiempo = como.lento ? esBaja(suTiempo) : estaBien(suTiempo)
    return cumpleTiempo && (como.preciso ? suyas.every(estaBien) : suyas.some(esBaja))
  }).map(({ tiempo }) => nombrarTarea(tiempo))
}

const CUALITATIVO: readonly ReglaDeInterpretacion[] = [
  {
    id: 'cualitativo.laberintos',
    apartado: 'cualitativo',
    cuando: 'En Laberintos, atravesar paredes o entrar en caminos sin salida está en 6 o menos.',
    fuente: manual(2, 'Estructura', 'Laberintos'),
    decir: (hechos) => {
      const [limites, planeacion] = [
        lugar(hechos, 'laberintos_atravesar'),
        lugar(hechos, 'laberintos_sin_salida'),
      ]
      if (limites !== 'baja' && planeacion !== 'baja') return null
      if (limites === planeacion) {
        return 'En Laberintos falla en las dos cosas que el manual separa: respetar los límites y planear el camino.'
      }
      return limites === 'baja'
        ? 'En Laberintos falla más en respetar los límites (atraviesa paredes) que en planear el camino.'
        : 'En Laberintos falla más en planear el camino (entra en caminos sin salida) que en respetar los límites.'
    },
  },
  {
    id: 'cualitativo.senalamiento',
    apartado: 'cualitativo',
    cuando: 'Señalamiento tiene hoja detallada y sus aciertos o perseveraciones están en 6 o menos.',
    fuente: descripcion('Señalamiento autodirigido'),
    decir: (hechos) => {
      const hoja = hechos.evaluacion.detalle.senalamiento
      const bajas = (['senalamiento_aciertos', 'senalamiento_perseveraciones'] as const).filter(
        (una) => lugar(hechos, una) === 'baja',
      )
      if (!hoja || bajas.length === 0) return null
      const { perseveraciones, omisiones } = calificarSenalamiento(hoja.senaladas)
      return `En Señalamiento autodirigido hizo ${contar(perseveraciones, 'señalamiento repetido', 'señalamientos repetidos')} y omitió ${contar(omisiones, 'figura', 'figuras')}. Son las dos formas de perder la cuenta de lo ya señalado.`
    },
  },
  {
    id: 'cualitativo.ordenamiento',
    apartado: 'cualitativo',
    cuando: 'Alguna lista de Ordenamiento alfabético no se logró en cinco ensayos.',
    fuente: manual(4, 'Ordenamiento alfabético de palabras'),
    decir: ({ perfil }) => {
      const suyas = perfil.filter(({ nivel }) => nivel === 'no lograda')
      if (suyas.length === 0) return null
      return `En Ordenamiento alfabético no logró en cinco ensayos ${enumerar(suyas.map(({ variable }) => `la ${nombrarSuelta(variable)}`))}. El código es 0 y el perfil no tiene celda para eso: no se ve en la gráfica.`
    },
  },
  {
    id: 'cualitativo.cartas',
    apartado: 'cualitativo',
    cuando: 'Alguna clase de error de Clasificación de cartas está en 6 o menos.',
    fuente: manual(2, 'Tabla 2-2'),
    decir: (hechos) => {
      const suyos = ERRORES_DE_CARTAS.filter(({ variable }) => lugar(hechos, variable) === 'baja')
      if (suyos.length === 0) return null
      return enLista(
        'En Clasificación de cartas comete más errores de esta clase que su grupo:',
        suyos.map(
          ({ variable, uno, varios, que }) =>
            `${contar(naturalDe(hechos, variable) ?? 0, uno, varios)}: ${que}.`,
        ),
      )
    },
  },
  {
    id: 'cualitativo.stroop',
    apartado: 'cualitativo',
    cuando: 'Los errores tipo Stroop de la forma A o de la B están en 6 o menos.',
    fuente: descripcion('Efecto Stroop'),
    decir: (hechos) => {
      const formas = (['A', 'B'] as const).filter(
        (forma) => lugar(hechos, `stroop${forma}_errores_stroop`) === 'baja',
      )
      if (formas.length === 0) return null
      const cuantos = formas.map(
        (forma) => `${naturalDe(hechos, `stroop${forma}_errores_stroop`)} en la forma ${forma}`,
      )
      const alLeer = formas.filter((forma) => {
        const hoja = hechos.evaluacion.detalle[forma === 'A' ? 'stroop-a' : 'stroop-b']
        if (!hoja || hoja.leidas === null) return false
        const { erroresStroop, erroresNoStroop } = calificarStroop(forma, marcasDeStroop(hoja))
        return erroresNoStroop >= erroresStroop
      })
      return [
        `Errores al nombrar el color: ${enumerar(cuantos)}. Son compatibles con dificultad para inhibir una respuesta automática.`,
        ...(alLeer.length > 0
          ? [
              {
                nota: `En la forma ${enumerar(alLeer)} falló tanto o más al leer que al nombrar el color. Antes de hablar de inhibición conviene revisar la lectura, la vista y si entendió la consigna.`,
              },
            ]
          : []),
      ]
    },
  },
  {
    id: 'cualitativo.juego',
    apartado: 'cualitativo',
    cuando: 'El porcentaje de cartas de riesgo está en 6 o menos.',
    fuente: descripcion('Juego de cartas'),
    decir: (hechos) =>
      lugar(hechos, 'juego_riesgo_pct') === 'baja'
        ? `En el Juego de cartas, el ${naturalDe(hechos, 'juego_riesgo_pct')} % de sus elecciones fue de los bloques 4 y 5: dan más puntos, y sus castigos son más costosos y más frecuentes.`
        : null,
  },
  {
    id: 'cualitativo.juego-ritmo',
    apartado: 'cualitativo',
    cuando: 'El Juego de cartas tiene hoja detallada con 20 cartas o más: compara sus dos mitades.',
    fuente: descripcion('Juego de cartas'),
    decir: ({ baremo, evaluacion }) => {
      const cartas = casillasDeJuego(evaluacion.detalle.juego ?? { casillas: [], ultimaDelCuatro: 0, respuestas: [] })
      if (!baremo || cartas.length < 20) return null
      const mitad = Math.floor(cartas.length / 2)
      const riesgo = (parte: typeof cartas) =>
        Math.round((parte.filter(({ bloque }) => bloque >= 4).length / parte.length) * 100)
      const [antes, despues] = [riesgo(cartas.slice(0, mitad)), riesgo(cartas.slice(mitad))]
      const cambio =
        despues < antes
          ? 'Fue dejando las cartas de riesgo, que es lo que la tarea busca ver.'
          : 'No fue dejando las cartas de riesgo, que es lo que la tarea busca ver.'
      return `En el Juego de cartas, las de riesgo fueron el ${antes} % en la primera mitad y el ${despues} % en la segunda. ${antes === 0 && despues === 0 ? 'No tomó ninguna.' : cambio}`
    },
  },
  {
    id: 'cualitativo.hanoi',
    apartado: 'cualitativo',
    cuando: 'Los movimientos de una torre están en 6 o menos.',
    fuente: manual(4, 'Torre de Hanoi'),
    decir: (hechos) => {
      const suyas = ([3, 4] as const).filter(
        (discos) => lugar(hechos, `hanoi${discos}_movimientos`) === 'baja',
      )
      if (suyas.length === 0) return null
      const tareas = hechos.evaluacion.detalle.hanoi?.tareas
      return enLista(
        'En la Torre de Hanoi da más rodeos que su grupo:',
        suyas.map((discos) => {
          const { tipo1 = 0, tipo2 = 0 } = tareas?.[discos] ?? {}
          const errores = [
            tipo1 > 0 && `${contar(tipo1, 'vez movió', 'veces movió')} dos discos a la vez`,
            tipo2 > 0 && `${contar(tipo2, 'vez puso', 'veces puso')} uno grande sobre uno pequeño`,
          ].filter((uno) => uno !== false)
          const minimo = `el mínimo es ${minimoDeHanoi(discos)}${discos === 4 ? ', aunque el manual imprime 14' : ''}`
          return `Con ${discos} discos, ${naturalDe(hechos, `hanoi${discos}_movimientos`)} movimientos; ${minimo}.${errores.length > 0 ? ` Además, ${enumerar(errores)}.` : ''}`
        }),
      )
    },
  },
  {
    id: 'cualitativo.metamemoria',
    apartado: 'cualitativo',
    cuando: 'Los errores positivos o negativos de Metamemoria están en 6 o menos.',
    fuente: descripcion('Metamemoria'),
    decir: (hechos) => {
      const [demas, demenos] = [
        lugar(hechos, 'metamemoria_pos') === 'baja',
        lugar(hechos, 'metamemoria_neg') === 'baja',
      ]
      if (!demas && !demenos) return null
      const como =
        demas && demenos
          ? 'falla en las dos direcciones'
          : demas
            ? 'sobrestima cuánto va a recordar'
            : 'subestima cuánto va a recordar'
      return `En Metamemoria ${como}: en los cinco ensayos predijo ${contar(naturalDe(hechos, 'metamemoria_pos') ?? 0, 'palabra', 'palabras')} de más y ${naturalDe(hechos, 'metamemoria_neg') ?? 0} de menos.`
    },
  },
  {
    id: 'cualitativo.orden',
    apartado: 'cualitativo',
    cuando: 'En Memoria visoespacial, la secuencia está en 7 o más y los errores de orden, en 6 o menos.',
    fuente: manual(2, 'Estructura', 'Memoria de trabajo visoespacial'),
    decir: (hechos) => {
      const secuencia = puntuacion(hechos, 'visoespacial_secuencia_maxima')
      return secuencia && estaBien(secuencia) && lugar(hechos, 'visoespacial_errores_orden') === 'baja'
        ? 'En Memoria de trabajo visoespacial recuerda qué figuras se señalaron, pero falla en su orden.'
        : null
    },
  },
  {
    id: 'cualitativo.perseveracion',
    apartado: 'cualitativo',
    cuando: 'Las perseveraciones están en 6 o menos en dos subpruebas o más.',
    fuente: NOTA_DIDACTICA,
    decir: ({ perfil }) => {
      const suyas = perfil.filter((una) => PERSEVERACIONES.includes(una.variable) && esBaja(una))
      const tareas = porSubprueba(suyas).map(({ subprueba }) => subprueba.nombre)
      return tareas.length > 1
        ? `Persevera en tareas muy distintas: ${enumerar(tareas)}. Que se repita entre tareas pesa más que cualquiera de ellas sola.`
        : null
    },
  },
  {
    id: 'cualitativo.lento-preciso',
    apartado: 'cualitativo',
    cuando: 'El tiempo de una tarea está en 6 o menos y su precisión, en 7 o más.',
    fuente: NOTA_DIDACTICA,
    decir: (hechos) => {
      const suyas = ritmoDe(hechos, { lento: true, preciso: true })
      return suyas.length > 0
        ? `Despacio y bien: ${suyas.join('; ')}. Tarda más que su grupo y no falla más.`
        : null
    },
  },
  {
    id: 'cualitativo.ritmo-con-fallos',
    apartado: 'cualitativo',
    cuando: 'La precisión de una tarea está en 6 o menos y su tiempo, en 7 o más.',
    fuente: NOTA_DIDACTICA,
    decir: (hechos) => {
      const suyas = ritmoDe(hechos, { lento: false, preciso: false })
      return suyas.length > 0
        ? `A buen ritmo y con fallos: ${suyas.join('; ')}. Falla más que su grupo sin tardar más.`
        : null
    },
  },
  {
    id: 'cualitativo.lento-con-fallos',
    apartado: 'cualitativo',
    cuando: 'El tiempo y la precisión de una tarea están en 6 o menos.',
    fuente: NOTA_DIDACTICA,
    decir: (hechos) => {
      const suyas = ritmoDe(hechos, { lento: true, preciso: false })
      return suyas.length > 0
        ? `Despacio y con fallos: ${suyas.join('; ')}. Tomarse más tiempo no le bastó.`
        : null
    },
  },
  {
    id: 'cualitativo.observaciones',
    apartado: 'cualitativo',
    cuando: 'Se observó algo en una subprueba que tiene puntuaciones bajas.',
    fuente: REGISTRO,
    decir: ({ evaluacion: { aplicacion }, perfil }) => {
      const suyas = porSubprueba(perfil.filter(esBaja)).flatMap(({ subprueba }) => {
        const observado = enLinea(aplicacion.observaciones[subprueba.id] ?? '')
        return observado ? [`${subprueba.nombre}: «${observado}»`] : []
      })
      return suyas.length > 0
        ? enLista('Lo que se observó donde hay puntuaciones bajas:', suyas)
        : null
    },
  },
]

// ---------------------------------------------------------------------------------------------
// 6. Hipótesis: qué las apoya, qué las contradice y qué falta saber
// ---------------------------------------------------------------------------------------------

/** Con menos de dos puntuaciones bajas no hay hipótesis: una suelta es lo esperable. */
const MINIMO_DE_BAJAS = 2

interface ProcesoLeido extends Proceso {
  readonly bajas: readonly Puntuacion[]
  readonly bien: readonly Puntuacion[]
}

/** Los procesos con dos puntuaciones ubicadas o más, el más cargado de bajas primero. */
const leerProcesos = ({ perfil }: Hechos): ProcesoLeido[] =>
  PROCESOS.map((proceso) => {
    const suyas = perfil.filter(({ variable }) => proceso.puntuaciones.includes(variable))
    return { ...proceso, bajas: suyas.filter(esBaja), bien: suyas.filter(estaBien) }
  })
    .filter(({ bajas, bien }) => bajas.length + bien.length >= MINIMO_DE_BAJAS)
    .sort(
      (a, b) =>
        b.bajas.length / (b.bajas.length + b.bien.length) -
        a.bajas.length / (a.bajas.length + a.bien.length),
    )

const conHipotesis = (procesos: readonly ProcesoLeido[]) =>
  procesos.filter(({ bajas }) => bajas.length >= MINIMO_DE_BAJAS)

const TIEMPOS = RITMO.map(({ tiempo }) => tiempo)

const REGLAS_DE_HIPOTESIS: readonly ReglaDeInterpretacion[] = [
  {
    id: 'hipotesis.proceso',
    apartado: 'hipotesis',
    cuando: 'Un proceso reúne dos puntuaciones o más en 6 o menos. Los tiempos van aparte.',
    fuente: manual(2, 'Estructura'),
    decir: (hechos) =>
      conHipotesis(leerProcesos(hechos)).flatMap(({ nombre, dificultad, falta, bajas, bien }, i) => {
        const deUnaSola = new Set(bajas.map(({ subprueba }) => subprueba.id)).size === 1
        return [
          enLista(`Hipótesis ${i + 1}. ${nombre}: el rendimiento es compatible con ${dificultad}.`, [
            `A favor. ${listar(bajas)}.`,
            `En contra. ${bien.length > 0 ? listar(bien) : 'Ninguna otra puntuación del mismo proceso'}.`,
          ]),
          {
            nota: `Para la hipótesis ${i + 1} falta saber ${falta}.${deUnaSola ? ' Las puntuaciones que la apoyan salen de una sola subprueba: puede ser el mismo tropiezo contado varias veces.' : ''}`,
          },
        ]
      }),
  },
  {
    id: 'hipotesis.lentitud',
    apartado: 'hipotesis',
    cuando: 'Tres tiempos o más, y al menos la mitad de los ubicados, están en 6 o menos.',
    fuente: NOTA_DIDACTICA,
    decir: ({ perfil }) => {
      const suyos = perfil.filter(({ variable }) => TIEMPOS.includes(variable))
      const [bajos, bien] = [suyos.filter(esBaja), suyos.filter(estaBien)]
      if (bajos.length < 3 || bajos.length < bien.length) return null
      const nombrar = (tiempos: readonly Puntuacion[]) =>
        tiempos.map(({ variable, nivel }) => `${nombrarTarea(variable)} (${nivel})`).join('; ')
      return enLista(
        'Hipótesis alternativa, lentitud general: el rendimiento es compatible con ir despacio en casi todo, y eso solo ya baja las tareas con tiempo.',
        [
          `A favor. El tiempo en ${nombrar(bajos)}.`,
          `En contra. ${bien.length > 0 ? `El tiempo en ${nombrar(bien)}` : 'Ningún tiempo dentro de lo esperado'}.`,
          'Falta saber si toma medicación, cómo durmió, si tiene alguna limitación al mover la mano o al ver, y si prefería ir despacio para no fallar.',
        ],
      )
    },
  },
  {
    id: 'hipotesis.comun',
    apartado: 'hipotesis',
    cuando: 'Dos tercios o más de los procesos evaluados dan pie a una hipótesis, y son al menos tres.',
    fuente: NOTA_DIDACTICA,
    decir: (hechos) => {
      const todos = leerProcesos(hechos)
      const suyos = conHipotesis(todos)
      if (suyos.length < 3 || suyos.length < (todos.length * 2) / 3) return null
      const sanos = todos.filter((uno) => !suyos.includes(uno)).map(({ nombre }) => conMinuscula(nombre))
      return enLista(
        'Hipótesis alternativa, causa común: el rendimiento es compatible con algo que afecte a todas las tareas a la vez, y no con muchas dificultades separadas.',
        [
          `A favor. ${suyos.length} de los ${todos.length} procesos evaluados tienen dos puntuaciones bajas o más.`,
          `En contra. ${sanos.length > 0 ? `${conMayuscula(enumerar(sanos))}, sin dos puntuaciones bajas` : 'Ningún proceso queda a salvo'}.`,
          'Falta saber si entendió las consignas, si había cansancio o desánimo, y cómo están su atención, su vista y su oído.',
        ],
      )
    },
  },
  {
    id: 'hipotesis.ninguna',
    apartado: 'hipotesis',
    cuando: 'Ningún proceso reúne dos puntuaciones bajas.',
    fuente: NOTA_DIDACTICA,
    decir: (hechos) => {
      const todos = leerProcesos(hechos)
      if (todos.length === 0 || conHipotesis(todos).length > 0) return null
      return 'Ningún proceso reúne dos puntuaciones bajas: estos datos no dan pie a una hipótesis de dificultad. Tampoco prueban que no la haya.'
    },
  },
  {
    id: 'hipotesis.area-sin-proceso',
    apartado: 'hipotesis',
    cuando: 'Un área queda en alteración y ninguno de sus procesos reúne dos puntuaciones bajas.',
    fuente: NOTA_DIDACTICA,
    decir: (hechos) => {
      const conBajas = conHipotesis(leerProcesos(hechos))
      const suyas = AREAS.flatMap(({ id, nombre }) => {
        const { niveles = [], sumandos = [] } = hechos.baremo?.areas[id] ?? {}
        const explicada = conBajas.some(({ puntuaciones }) =>
          sumandos.some(({ variable }) => puntuaciones.includes(variable)),
        )
        const enAlteracion = niveles.length > 0 && niveles.every((nivel) => nivel.startsWith('Alt'))
        return enAlteracion && !explicada ? [conMinuscula(nombre)] : []
      })
      if (suyas.length === 0) return null
      return `${suyas.length === 1 ? 'El área' : 'Las áreas'} ${enumerar(suyas)} ${suyas.length === 1 ? 'queda' : 'quedan'} en alteración sin que ningún proceso suyo reúna dos puntuaciones bajas. El nivel puede venir de pocos puntos repartidos: míralo en la hoja de resumen antes de darle un significado.`
    },
  },
  {
    id: 'hipotesis.falta',
    apartado: 'hipotesis',
    cuando: 'Siempre que haya baremo.',
    fuente: manual(3, 'Funciones ejecutivas y otros procesos cognitivos'),
    decir: ({ baremo }) =>
      baremo && [
        'Las dificultades ejecutivas pueden afectar a la atención, la memoria y el lenguaje: hay que explorarlos con otros instrumentos.',
        {
          nota: 'Ninguna hipótesis se sostiene solo con esta batería. Faltan la entrevista, la historia clínica y escolar, cómo se maneja en su vida diaria y el cuestionario de daño frontal.',
        },
      ],
  },
]

// ---------------------------------------------------------------------------------------------
// Observaciones
// ---------------------------------------------------------------------------------------------

const OBSERVACIONES: readonly ReglaDeInterpretacion[] = [
  {
    id: 'observaciones.subpruebas',
    apartado: 'observaciones',
    cuando: 'Se escribió alguna observación al aplicar.',
    fuente: REGISTRO,
    decir: ({ evaluacion: { aplicacion } }) => {
      const suyas = SUBPRUEBAS.flatMap(({ id, nombre }) => {
        const observado = enLinea(aplicacion.observaciones[id] ?? '')
        return observado ? [`${nombre}: ${conPunto(observado)}`] : []
      })
      return suyas.length > 0 ? enLista('Conducta durante la aplicación:', suyas) : null
    },
  },
]

// ---------------------------------------------------------------------------------------------
// Advertencias: van siempre, y no se pueden borrar del informe
// ---------------------------------------------------------------------------------------------

const COLUMNAS = ['PFA', 'OM', 'DL', 'TOTAL'] as const satisfies readonly Columna[]

const ADVERTENCIAS: readonly ReglaDeInterpretacion[] = [
  {
    id: 'advertencias.normas',
    apartado: 'advertencias',
    cuando: 'Siempre.',
    fuente: manual(3, 'Características de la muestra'),
    decir: () => [
      'Las normas salen de 450 personas de 6 a 80 años elegidas por conveniencia.',
      {
        nota: 'Son normas mexicanas, repartidas en 11 grupos, y el manual no declara ninguna muestra peruana. Usarlas en Perú exige cautela.',
      },
    ],
  },
  {
    id: 'advertencias.medida',
    apartado: 'advertencias',
    cuando: 'Siempre.',
    fuente: manual(3, 'Confiabilidad y validez'),
    decir: () =>
      'El manual informa de una concordancia entre aplicadores de .80 y no trae el error estándar de medida. Por eso ninguna puntuación lleva aquí un margen.',
  },
  {
    id: 'advertencias.sensibilidad',
    apartado: 'advertencias',
    cuando: 'Siempre que haya baremo: se calcula con la tabla B de su grupo.',
    fuente: TABLA_B,
    decir: ({ baremo }) => {
      if (!baremo) return null
      const { grupo } = baremo
      const suyas = COLUMNAS.map((columna) => {
        const puntos = escribirNumero(Math.round(sensibilidad(grupo, columna) * 10) / 10)
        return `${puntos} en ${columna === 'TOTAL' ? 'el total' : conMinuscula(NOMBRE_COLUMNA[columna])}`
      })
      const tablas = [...new Set(COLUMNAS.map((columna) => tablaB(grupo.id, columna)))]
      return `En su grupo (${describirGrupo(grupo)}, ${tablas.length === 1 ? 'tabla' : 'tablas'} ${enumerar(tablas)}), un punto natural mueve de media estos puntos normalizados: ${enumerar(suyas)}. Cuanto mayor es la cifra, menos hace falta para cambiar de nivel.`
    },
  },
  {
    id: 'advertencias.lesion',
    apartado: 'advertencias',
    cuando: 'Siempre.',
    fuente: manual(1, 'Complejidad vs precisión neuropsicológica'),
    decir: () =>
      'Una puntuación baja no localiza una lesión. Que una prueba tenga un área principal no significa que sea exclusiva de esa área.',
  },
  {
    id: 'advertencias.nombres',
    apartado: 'advertencias',
    cuando: 'Siempre que haya baremo.',
    fuente: NOTA_DIDACTICA,
    decir: ({ baremo }) =>
      baremo &&
      '«Alteración» es el nombre de un tramo de la escala, no un diagnóstico. Si los totales siguieran la curva normal, unas 15 de cada 100 personas sanas quedarían ahí.',
  },
]

/** En el orden en que se leen. */
export const REGLAS: readonly ReglaDeInterpretacion[] = [
  ...PRUEBAS,
  ...VALIDEZ,
  ...TOTAL,
  ...REGLAS_DE_AREAS,
  ...REGLAS_DE_PERFIL,
  ...CUALITATIVO,
  ...REGLAS_DE_HIPOTESIS,
  ...OBSERVACIONES,
  ...ADVERTENCIAS,
]

/** Lo que se escribe cuando ninguna regla de un apartado tiene algo que decir. */
export const SIN_NADA: Partial<Record<IdDeApartado, string>> = {
  perfil: 'Todavía no hay ninguna puntuación ubicada en el perfil.',
  cualitativo:
    'Ninguna clase de error ni desfase entre velocidad y precisión destaca frente a su grupo.',
  hipotesis: 'Todavía no hay puntuaciones suficientes para proponer una hipótesis.',
}

export const SIN_BAREMO =
  'Sin baremo no hay con qué comparar: solo se describen las puntuaciones naturales.'
