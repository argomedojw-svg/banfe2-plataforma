import {
  calificarCartas,
  CARTAS_BASE,
  coincidencias,
  TARJETAS,
  type Carta,
  type EnsayoDeCartas,
} from '../../motor'
import type { DatosDelCaso, Decision, Dicho, Razon } from '../tipos'

/** Algo que la persona dice o hace entre dos cartas. */
export interface Incidente {
  /** Ocurre después de esta carta. */
  tras: number
  titulo: string
  hace: string
  dice: Dicho
  razones: readonly Razon[]
  decision: Extract<Decision, { tipo: 'opcion' }>
}

export interface Jugada extends EnsayoDeCartas {
  carta: Carta
  /** Montón en el que la coloca, del 0 al 3. */
  monton: number
  /** Segundo en que la deja sobre la mesa. */
  segundo: number
}

export interface CasoDeCartas extends DatosDelCaso {
  /** Las cartas colocadas antes del límite, con lo que fue cada una. */
  jugadas: readonly Jugada[]
  /** Montones de las que seguiría colocando si nadie lo suspende. */
  sobrantes: readonly number[]
  /** Lo que marca el cronómetro al terminar o al suspender. */
  segundos: number
  suspendida: boolean
  incidentes: readonly Incidente[]
}

/** Cada cuánto coloca una carta: tras un «incorrecto» tarda más en decidirse. */
const PAUSA_TRAS_ERROR = 1.8

/** «1312…»: en qué montón, del 1 al 4, cae cada carta. */
export function jugar(montones: string, segundos: number, ultima = segundos): Jugada[] {
  const elegidos = [...montones].map((monton) => Number(monton) - 1)
  const letras = elegidos.map((monton, i) => coincidencias(TARJETAS[i]!, CARTAS_BASE[monton]!))
  const ensayos = calificarCartas(letras)
  const pesos = ensayos.map((_, i) => (ensayos[i - 1]?.tachadas.length ? PAUSA_TRAS_ERROR : 1))
  const total = pesos.reduce((suma, peso) => suma + peso, 0)
  let llevado = 0
  return ensayos.map((ensayo, i) => {
    llevado += pesos[i]!
    return {
      ...ensayo,
      carta: TARJETAS[i]!,
      monton: elegidos[i]!,
      segundo: Math.round((llevado / total) * ultima),
    }
  })
}

const PIDE_CONFIRMACION: Omit<Incidente, 'tras'> = {
  titulo: 'Pide confirmación',
  hace: 'Mira al evaluador y pregunta: «¿Así está bien?».',
  dice: { clase: 'silencio' },
  razones: [
    {
      texto:
        'La consigna ya dijo que, si es correcta, no se dirá nada. Un «correcto» se permite solo si lo necesita para seguir.',
      regla: 'cartas.refuerzo',
    },
  ],
  decision: {
    tipo: 'opcion',
    regla: 'cartas.refuerzo',
    pregunta: 'Acertó y espera tu respuesta. ¿Qué haces?',
    opciones: [
      {
        texto: 'Responder «sí, muy bien» y hacerlo en cada acierto',
        porque: 'El manual pide evitar al máximo el refuerzo de las clasificaciones correctas.',
      },
      {
        texto: 'No decir nada y esperar a que tome la siguiente',
        correcta: true,
        porque:
          'Es lo que anunció la consigna. Si no pudiera continuar, el manual permite un «correcto».',
      },
      {
        texto: 'Preguntar por qué puso ahí la carta',
        porque: 'El manual es explícito: no se pregunta qué criterio está utilizando.',
      },
    ],
  },
}

const QUIERE_MOVERLA: Omit<Incidente, 'tras'> = {
  titulo: 'Quiere mover la carta',
  hace: 'Al oír «incorrecto», estira la mano para cambiar la carta de montón.',
  dice: { clase: 'propio', texto: 'Déjela ahí y tome la siguiente.' },
  razones: [
    {
      texto: 'Una carta colocada no se mueve. La siguiente va encima.',
      regla: 'cartas.no-mover',
    },
    { texto: 'La consigna ya lo dice: «entonces deja ahí la carta, toma la siguiente».', regla: 'cartas.consigna' },
  ],
  decision: {
    tipo: 'opcion',
    regla: 'cartas.no-mover',
    pregunta: '¿Se lo permites?',
    opciones: [
      {
        texto: 'Sí, una sola vez, y corriges el registro',
        porque: 'El registro perdería el error, y con él la clase de error que fue.',
      },
      {
        texto: 'No: la carta se queda y toma la siguiente',
        correcta: true,
        porque: 'Cada carta colocada frente a las de base no se puede mover de su sitio.',
      },
      {
        texto: 'Sí, si la cambia antes de cinco segundos',
        porque: 'El manual no da ningún margen para corregir.',
      },
    ],
  },
}

const PREGUNTA_EL_CRITERIO: Omit<Incidente, 'tras'> = {
  titulo: 'Pregunta por el criterio',
  hace: 'Se detiene y pregunta: «¿Pero va por color o por forma?».',
  dice: { clase: 'silencio' },
  razones: [
    {
      texto:
        'El manual prohíbe preguntarle qué criterio usa y pide no avisar de los cambios, pero no dice qué responder si pregunta. Revelarlo anularía la tarea.',
      silencio: 'cartas.pregunta-criterio',
    },
  ],
  decision: {
    tipo: 'opcion',
    regla: 'cartas.consigna',
    pregunta: '¿Qué dice el manual que respondas?',
    opciones: [
      {
        texto: 'Decirle el criterio en curso',
        porque: 'Descubrirlo es la tarea: mide si genera hipótesis de clasificación.',
      },
      {
        texto: 'Decirle que acaba de cambiar',
        porque: 'El manual pide no notificar el cambio de clasificación.',
      },
      {
        texto: 'El manual no lo indica',
        correcta: true,
        porque: 'Dice lo que no debes hacer, revelarlo o preguntarlo, pero no da una respuesta.',
      },
    ],
  },
}

export const LIMITE_DE_CARTAS = 600

/** Ejemplos simulados. Se escribe en qué montón cae cada carta; lo demás lo dice el motor. */
export const CASOS_DE_CARTAS: readonly CasoDeCartas[] = [
  {
    id: 'andrea',
    dificultad: 'Sin complicaciones',
    persona: { nombre: 'Andrea', edad: 29, escolaridad: 16, nota: 'Es contadora.' },
    situaciones: [
      'Descubre cada criterio con uno o dos errores',
      'Cartas que coinciden con dos criterios',
      'Pide confirmación',
    ],
    jugadas: jugar('1312431243121214241332411234123412313214143241341234123411342134', 312),
    sobrantes: [],
    segundos: 312,
    suspendida: false,
    incidentes: [{ tras: 3, ...PIDE_CONFIRMACION }],
  },
  {
    id: 'diego',
    dificultad: 'Errores típicos',
    persona: { nombre: 'Diego', edad: 13, escolaridad: null, nota: 'Va en 1.º de secundaria.' },
    situaciones: [
      'Diez aciertos que no son seguidos',
      'Perseveración y perseveración diferida',
      'Una carta que no coincide en nada',
      'Quiere mover una carta y pregunta el criterio',
    ],
    jugadas: jugar('1342311242124312121322411132132424341234123414332431421331241234', 408),
    sobrantes: [],
    segundos: 408,
    suspendida: false,
    incidentes: [
      { tras: 6, ...QUIERE_MOVERLA },
      { tras: 17, ...PREGUNTA_EL_CRITERIO },
    ],
  },
  {
    id: 'ramon',
    dificultad: 'Decisión difícil',
    persona: { nombre: 'Ramón', edad: 71, escolaridad: 12, nota: 'Está jubilado.' },
    situaciones: [
      'Ensayos que cumplen dos clases de error',
      'Un error cinco cartas después de otro parecido',
      'Se cumplen los diez minutos con cartas en la mano',
    ],
    jugadas: jugar('4332433422324312124312434132132423441224123412332434', LIMITE_DE_CARTAS, 592),
    sobrantes: [1, 1, 2],
    segundos: LIMITE_DE_CARTAS,
    suspendida: true,
    incidentes: [{ tras: 20, ...PIDE_CONFIRMACION }],
  },
]
