import {
  LIMITE_DE_REFRANES,
  puntosDeRefran,
  redondear,
  REFRANES,
  type OpcionDeRefran,
} from '../../motor'
import { enumerar, escribirNumero, escribirReloj } from '../../ui/textos'
import { contarTotales, decidirRedondeo, explicarRedondeo, pasarAlResumen, pasarASegundos } from '../cierre'
import { puntuacionesDe, type FilaDeResumen } from '../codigos'
import {
  abrirGuion,
  CALLA,
  conTusPalabras,
  leerDelProtocolo,
  literal,
  no,
  NO_LO_INDICA,
  preguntar,
  si,
  type Escena,
} from '../guion'
import type { Decision, Paso, Persona, Razon } from '../tipos'
import { elegidaEn, type CasoDeRefranes, type RespuestaDeRefran } from './casos'
import {
  anotarRefran,
  explicarPuntos,
  HOJA_DE_REFRANES,
  reglaDePuntos,
  totalesDeRefranes,
  VALORES,
  type HojaDeRefranes,
} from './hoja'

/** Lo que tiene delante la persona, y lo que señala o dice. */
export interface MesaDeRefranes {
  /** El refrán que está leyendo. `null`: la hoja, sin empezar. */
  numero: number | null
  elegida: OpcionDeRefran | null
  voz: string | null
}

export const HOJA_A_LA_VISTA: MesaDeRefranes = { numero: null, elegida: null, voz: null }

export const RESUMEN_DE_REFRANES: readonly FilaDeResumen[] = [
  { variable: 'refranes_aciertos', rotulo: 'Aciertos', clave: 'aciertos' },
  { variable: 'refranes_tiempo', rotulo: 'Tiempo', clave: 'tiempo' },
]

const DESDE = 10
const RECIEN_CUMPLIDOS = 12

/** Solo se pregunta cuando la edad puede hacer dudar. */
export function decidirEdad({ nombre, edad }: Persona): Decision[] {
  if (edad > RECIEN_CUMPLIDOS) return []
  return [
    preguntar(
      'refranes.edad',
      `${nombre} tiene ${edad} años. ¿Le aplicas los refranes?`,
      si('Sí, los cinco', `Se aplican a partir de los ${DESDE} años, y desde ahí son iguales para todas las edades.`),
      no('No: el sentido figurado llega más tarde', `El manual los aplica desde los ${DESDE}, y su grupo tiene baremo.`),
      no('Sí, pero solo los tres primeros', 'Eso no ocurre en esta subprueba: se aplican los cinco.'),
    ),
  ]
}

const decidirConsigna = (): Decision =>
  preguntar(
    'refranes.consigna',
    'La hoja de los refranes está delante de la persona. ¿Qué dices?',
    si(
      '«Lea cada refrán en voz alta y elija cuál de las tres opciones describe mejor su significado. Comience.»',
      'Pide las dos cosas: leer en voz alta y elegir. Aquí va algo abreviada; al aplicar se dice la literal.',
    ),
    no(
      '«Lea cada refrán y explíqueme con sus palabras qué quiere decir. Comience.»',
      'Se trata de elegir entre tres opciones. Explicarlo sería otra prueba.',
    ),
    no(
      '«Elija en cada refrán la opción con la que esté más de acuerdo. Comience.»',
      'No se pide una opinión, sino el significado del refrán.',
    ),
  )

export const decidirSiLee = ({ persona: { nombre }, noVe }: CasoDeRefranes): Decision =>
  preguntar(
    'refranes.leer',
    `${nombre} dice: «${noVe}». ¿Qué haces?`,
    si(
      'Leerle los refranes y las opciones',
      'Es el caso que prevé el manual: una dificultad visual que lo hace estrictamente necesario.',
    ),
    no('Dejar la subprueba sin aplicar', 'No hace falta: el manual permite que leas tú.'),
    no(
      'Contarle cada refrán con palabras más sencillas',
      'Puedes leer lo impreso, no cambiarlo: estarías interpretando en su lugar.',
    ),
  )

export const decidirVozAlta = (numero: number): Decision =>
  preguntar(
    'refranes.voz-alta',
    `Empieza a leer el refrán ${numero} en silencio. ¿Qué haces?`,
    si('Pedirle que lo lea en voz alta', 'Lo pide la consigna, y así sabes si lo leyó bien.'),
    no('Dejarle: lo que cuenta es la opción que elija', 'Si se salta una palabra, no sabrás por qué falló.'),
    no('Leérselo tú', 'Solo puedes leer tú por una dificultad visual.', 'refranes.leer'),
  )

const POR_VALER = {
  1: 'Un 1, porque es la correcta',
  0.5: 'Un 0.5, porque es la cercana',
  0: 'Un 0, porque no es la correcta',
}

const decidirRegistro = (numero: number, elegida: OpcionDeRefran): Decision =>
  preguntar(
    'refranes.registro',
    `Dice: «La ${elegida}». ¿Qué anotas?`,
    si(`La letra ${elegida}`, 'Se registra la opción elegida. Los puntos se dan después, con la tabla.'),
    no(POR_VALER[puntosDeRefran(numero, elegida)], 'Sin la letra no podrás revisar si la calificaste bien.'),
    no('Por qué la eligió', 'No hay que preguntárselo. Se registra la opción.'),
  )

const decidirSiResponde = (dice: string): Decision =>
  preguntar(
    'refranes.consigna',
    `Pregunta: «${dice}» ¿Dice el manual qué contestar?`,
    si(NO_LO_INDICA, 'Aquí se contesta algo neutral, «siga, por favor», sin decir si acertó.'),
    no('Sí: decirle cuáles acertó', 'El manual no lo dice, y cambiaría cómo responde los siguientes.'),
    no('Sí: explicarle los que falló', 'Se convertiría en una clase. El manual no lo prevé.'),
  )

const decidirSiVale = ({ elige }: RespuestaDeRefran): Decision => {
  const [primera, ultima] = [elige[0]!.opcion, elige.at(-1)!.opcion]
  return preguntar(
    'refranes.registro',
    `Dice: «La ${primera}… no, la ${ultima}». ¿Dice el manual cuál se registra?`,
    si(NO_LO_INDICA, `Aquí se registra la última, la ${ultima}, y se deja legible la primera.`),
    no(`Sí: la ${primera}, porque cuenta lo primero que dice`, 'Eso vale en Stroop, donde el manual sí dice qué hacer si rectifica. Aquí no dice nada.'),
    no('Sí: la que valga más puntos', 'El manual no lo dice, y sería elegir por la persona.'),
  )
}

/** Uno, medio o cero: siempre en ese orden. */
function decidirPuntos(numero: number, elegida: OpcionDeRefran): Decision {
  const correcto = puntosDeRefran(numero, elegida)
  const porque = explicarPuntos(numero, elegida)
  return {
    tipo: 'opcion',
    regla: reglaDePuntos(numero, elegida),
    pregunta: `Refrán ${numero}: eligió la ${elegida}. ¿Cuánto vale?`,
    opciones: VALORES.map((valor) => {
      const texto = valor === 1 ? '1 punto' : `${escribirNumero(valor)} puntos`
      return valor === correcto ? si(texto, porque) : no(texto, porque)
    }),
  }
}

export function guionDeRefranes(
  caso: CasoDeRefranes,
): Paso<Escena<MesaDeRefranes, HojaDeRefranes>>[] {
  const { persona, respuestas, termina, noVe, enSilencio, pregunta } = caso
  const { nombre } = persona
  const guion = abrirGuion<MesaDeRefranes, HojaDeRefranes>({
    mesa: HOJA_A_LA_VISTA,
    hoja: HOJA_DE_REFRANES,
    segundo: null,
  })

  if (noVe) {
    guion.poner({ mesa: { ...HOJA_A_LA_VISTA, voz: noVe } })
    guion.paso({
      donde: 'Antes de empezar',
      titulo: 'No distingue las letras',
      dice: conTusPalabras('No se preocupe. Yo se los leo.'),
      hace: `Aleja la hoja y dice: «${noVe}.»`,
      anota: '«Leyó el evaluador: sin lentes», en observaciones.',
      razones: [
        { texto: 'Solo se lee por la persona si no ve bien.', regla: 'refranes.leer' },
      ],
      decision: decidirSiLee(caso),
    })
  }
  guion.poner({ mesa: HOJA_A_LA_VISTA, segundo: 0 })
  guion.paso({
    donde: 'Antes de empezar',
    titulo: 'La consigna',
    dice: literal('refranes.consigna'),
    hace: noVe ? 'Escucha con atención.' : 'Mira la hoja.',
    anota: 'Pone en marcha el cronómetro.',
    razones: [
      { texto: 'Leer en voz alta y elegir la que mejor lo describe.', regla: 'refranes.consigna' },
      { texto: 'La persona tiene la hoja delante.', silencio: 'refranes.mesa' },
    ],
    empieza: 'evaluador',
    decision: [...decidirEdad(persona), decidirConsigna()],
  })

  respuestas.forEach((respuesta, i) => {
    const numero = i + 1
    const { texto, opciones } = REFRANES[i]!
    const { elige } = respuesta
    const leido = leerDelProtocolo(
      [texto, ...Object.entries(opciones).map(([letra, una]) => `${letra}) ${una}`)].join('. '),
      'subprueba 11',
    )
    if (enSilencio === numero) {
      guion.poner({ mesa: { ...HOJA_A_LA_VISTA, numero }, segundo: respuesta.lee })
      guion.paso({
        donde: `Refrán ${numero}`,
        titulo: 'Lee en silencio',
        dice: conTusPalabras('Léalo en voz alta, por favor.'),
        hace: 'Mueve los labios, sin voz.',
        razones: [
          { texto: 'La consigna pide leer en voz alta.', regla: 'refranes.voz-alta' },
        ],
        decision: decidirVozAlta(numero),
      })
    }
    if (elige.length === 0) {
      guion.poner({
        mesa: { ...HOJA_A_LA_VISTA, numero },
        hoja: {
          ...guion.escena().hoja,
          totales: { ...guion.escena().hoja.totales, tiempo: LIMITE_DE_REFRANES },
        },
        segundo: LIMITE_DE_REFRANES,
      })
      guion.paso({
        donde: `Refrán ${numero}`,
        titulo: 'Se cumplen los cinco minutos',
        dice: conTusPalabras('Dejémoslo aquí. Muchas gracias.'),
        hace: '«Este me lo decía mi mamá… A ver…»',
        anota: `${LIMITE_DE_REFRANES} en Tiempo, y «suspendida en el ${numero}» en observaciones.`,
        razones: [
          { texto: 'Se suspende a los cinco minutos.', regla: 'refranes.limite' },
          { texto: 'Qué anotar entonces no lo dice. Aquí, el tiempo del límite.', silencio: 'refranes.suspendido' },
        ],
        decision: preguntar(
          'refranes.limite',
          `Van ${escribirReloj(LIMITE_DE_REFRANES)} y ${nombre} todavía piensa el refrán ${numero}. ¿Qué haces?`,
          si('Suspender la prueba', 'El manual manda suspender a los cinco minutos.'),
          no('Esperar: es el último', 'El límite no depende de cuántos falten.'),
          no('Anotar la que parecía preferir', 'Solo se registra lo que la persona elige.'),
        ),
      })
      return
    }
    const cambia = elige.length > 1
    const elegida = elegidaEn(respuesta)!
    const dice = cambia ? `La ${elige[0]!.opcion}… no, la ${elegida}` : `La ${elegida}`
    const ultimo = numero === respuestas.length
    guion.poner({
      mesa: { numero, elegida, voz: dice },
      hoja: anotarRefran(guion.escena().hoja, numero, {
        elegida,
        tachada: cambia ? elige[0]!.opcion : null,
      }),
      segundo: elige.at(-1)!.segundo,
    })
    guion.paso({
      donde: `Refrán ${numero}`,
      titulo: cambia ? 'Elige una y la cambia' : `Elige la ${elegida}`,
      dice: noVe ? leido : CALLA,
      hace: `${noVe ? 'Escucha las tres opciones' : 'Lo lee en voz alta'} y dice: «${dice}.»`,
      anota: cambia ? `La ${elegida}, con la ${elige[0]!.opcion} tachada.` : `La ${elegida}.`,
      razones: cambia
        ? [
            {
              texto: 'Vale la última. La primera se tacha, sin borrarla.',
              silencio: 'refranes.cambia',
            },
          ]
        : [
            {
              texto: 'Se registra la letra, no si es buena o mala.',
              regla: 'refranes.registro',
            },
          ],
      empieza: noVe ? 'evaluador' : 'persona',
      ...(cambia
        ? { decision: decidirSiVale(respuesta), empieza: 'persona' as const }
        : numero === 1 && !noVe
          ? { decision: decidirRegistro(numero, elegida) }
          : {}),
    })
    if (pregunta?.tras === numero) {
      guion.poner({ mesa: { ...HOJA_A_LA_VISTA, numero, elegida, voz: pregunta.dice } })
      guion.paso({
        donde: `Refrán ${numero}`,
        titulo: 'Quiere saber si acierta',
        dice: conTusPalabras('Siga, por favor.'),
        hace: `«${pregunta.dice}»`,
        razones: [
          { texto: 'Se contesta algo neutral, sin decir si acertó.', silencio: 'refranes.pregunta' },
        ],
        decision: decidirSiResponde(pregunta.dice),
      })
    }
    if (ultimo && termina !== null) {
      const { hoja } = guion.escena()
      guion.poner({
        mesa: HOJA_A_LA_VISTA,
        hoja: { ...hoja, totales: { ...hoja.totales, tiempo: termina } },
        segundo: termina,
      })
      guion.paso({
        donde: 'Final',
        titulo: 'Termina los cinco',
        dice: CALLA,
        hace: 'Devuelve la hoja.',
        anota: `${termina} en Tiempo.`,
        razones: [
          {
            texto: `El cronómetro marca ${escribirReloj(termina)}: son ${termina} segundos.`,
            regla: 'refranes.tiempo',
          },
        ],
        decision: pasarASegundos('refranes.tiempo', termina),
      })
    }
  })

  guion.poner({ mesa: null, segundo: null })
  // Las que se califican de un vistazo van juntas; las que hacen dudar, una por una.
  const evidentes = respuestas.flatMap((respuesta, i) => {
    const elegida = elegidaEn(respuesta)
    return elegida !== null && reglaDePuntos(i + 1, elegida) === 'refranes.correctas' ? [i + 1] : []
  })
  const calificar = (numeros: readonly number[]) => {
    for (const numero of numeros) {
      const puntos = puntosDeRefran(numero, elegidaEn(respuestas[numero - 1]!))
      guion.poner({ hoja: anotarRefran(guion.escena().hoja, numero, { puntos }) })
    }
  }
  calificar(evidentes)
  const [muestra] = evidentes
  if (muestra !== undefined) {
    const suya = elegidaEn(respuestas[muestra - 1]!)!
    guion.paso({
      donde: 'Calificación',
      titulo: evidentes.length === 1 ? `Refrán ${muestra}` : `Refranes ${enumerar(evidentes.map(String))}`,
      anota: `1 punto${evidentes.length === 1 ? '' : ' en cada uno'}.`,
      razones: [
        {
          texto: `${enumerar(evidentes.map((numero) => `${numero}${elegidaEn(respuestas[numero - 1]!)}`))}: ${evidentes.length === 1 ? 'es la correcta' : 'son las correctas'} de la tabla.`,
          regla: 'refranes.correctas',
        },
      ],
      empieza: 'evaluador',
      decision: decidirPuntos(muestra, suya),
    })
  }
  respuestas.forEach((respuesta, i) => {
    const numero = i + 1
    if (evidentes.includes(numero)) return
    const elegida = elegidaEn(respuesta)
    calificar([numero])
    const puntos = puntosDeRefran(numero, elegida)
    guion.paso({
      donde: 'Calificación',
      titulo: elegida === null ? `Refrán ${numero}, sin responder` : `Refrán ${numero}`,
      anota: `${puntos === 1 ? '1 punto' : `${escribirNumero(puntos)} puntos`}.`,
      razones: [
        elegida === null
          ? { texto: 'Sin respuesta no hay puntos.', silencio: 'refranes.suspendido' }
          : { texto: explicarPuntos(numero, elegida), regla: reglaDePuntos(numero, elegida) },
      ],
      empieza: 'evaluador',
      ...(elegida !== null && { decision: decidirPuntos(numero, elegida) }),
    })
  })
  contarTotales(guion, totalesDeRefranes(guion.escena().hoja))

  const { aciertos } = guion.escena().hoja.totales
  const enMedio = redondear(aciertos!, null) === null
  const razones: Razon[] = enMedio
    ? [
        {
          texto: `${escribirNumero(aciertos!)}: ${explicarRedondeo(aciertos!)} Decides tú y lo dejas escrito.`,
          regla: 'refranes.redondeo',
        },
      ]
    : []
  pasarAlResumen(
    guion,
    persona,
    puntuacionesDe(persona, RESUMEN_DE_REFRANES, guion.escena().hoja.totales),
    {
      razones,
      decision: enMedio
        ? [
            decidirRedondeo(
              'refranes.redondeo',
              aciertos!,
              `Tiene ${escribirNumero(aciertos!)} aciertos. ¿Qué pasas a la hoja de resumen?`,
            ),
          ]
        : [],
    },
  )
  return guion.pasos
}
