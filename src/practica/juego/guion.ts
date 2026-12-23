import {
  BLOQUES,
  CASILLAS_DEL_JUEGO,
  contarJugadas,
  LIMITE_DEL_JUEGO,
  type BloqueDePuntos,
  type Jugada,
} from '../../motor'
import { contar, enumerar, escribirNumero, escribirReloj } from '../../ui/textos'
import { contarTotales, decidirRedondeo, explicarRedondeo, pasarAlResumen } from '../cierre'
import { codigoDe, grupoDe, puntuacionesDe, type FilaDeResumen } from '../codigos'
import {
  abrirGuion,
  conTusPalabras,
  leerDelProtocolo,
  literal,
  no,
  NO_LO_INDICA,
  pedirCifra,
  preguntar,
  si,
  type Escena,
} from '../guion'
import type { Total } from '../reto'
import type { Decision, Paso, Persona, Razon } from '../tipos'
import {
  cuandoSeDescubre,
  cuandoToma,
  jugadasDe,
  terminaDe,
  type CasoDeJuego,
  type Incidente,
} from './casos'
import { conteosDeJuego, cuentasDeJuego, HOJA_DE_JUEGO, type HojaDeJuego } from './hoja'

export const RESUMEN_DE_JUEGO: readonly FilaDeResumen[] = [
  { variable: 'juego_puntuacion_total', rotulo: 'Puntuación total', clave: 'total' },
  { variable: 'juego_riesgo_pct', rotulo: 'Porcentaje de cartas de riesgo', clave: 'riesgo' },
]

export interface MesaDeJuego {
  /** Primero se colocan los puntos y después los castigos. */
  puesto: 'nada' | 'puntos' | 'todo'
  jugadas: readonly Jugada[]
  /** Si ya se dio vuelta el castigo de la última carta. */
  descubierta: boolean
  /** Lo que la persona dice o hace aparte de elegir. */
  aparte: string | null
}

export const MESA_PUESTA: MesaDeJuego = {
  puesto: 'todo',
  jugadas: [],
  descubierta: true,
  aparte: null,
}

export const MESA_VACIA: MesaDeJuego = { ...MESA_PUESTA, puesto: 'nada' }

const EN_LETRAS: Record<number, string> = {
  0: 'Cero',
  2: 'Menos dos',
  3: 'Menos tres',
  5: 'Menos cinco',
  8: 'Menos ocho',
  12: 'Menos doce',
}

/** Lo que se dice al mostrar la carta de enfrente. */
export const decirCastigo = (castigo: number) => EN_LETRAS[castigo]!

export function comoAnotar({ bloque, castigo }: Jugada) {
  return { bloque, castigo: castigo > 0 }
}

export const decidirMontaje = (): Decision =>
  preguntar(
    'juego.montaje',
    'Tienes a la persona enfrente. ¿Dónde pones el bloque de 1 punto?',
    si('A su izquierda, que es tu derecha', 'Van del 1 al 5 de izquierda a derecha para quien elige.'),
    no('A tu izquierda, que es su derecha', 'Así la persona los vería del 5 al 1.'),
    no('En el centro, y los demás a los lados', 'Van en fila y en orden: del 1 al 5.'),
  )

const decidirBocaAbajo = (): Decision =>
  preguntar(
    'juego.boca-abajo',
    '¿Cómo pones los cinco bloques de castigo?',
    si(
      'De tu lado, cada uno frente al suyo y boca abajo',
      'Así tomas siempre la que corresponde, sin que se vea antes.',
    ),
    no(
      'De tu lado, cada uno frente al suyo y boca arriba',
      'Vería los castigos antes de elegir, y no habría nada que descubrir.',
    ),
    no('Todos en un solo montón', 'Cada bloque de puntos tiene sus propios castigos enfrente.'),
  )

export const decidirSecuencia = (): Decision =>
  preguntar(
    'juego.secuencia',
    'Cada bloque de castigos ya está boca abajo. ¿Qué carta tiene que haber quedado arriba?',
    si('La número 1', 'Es la primera que vas a tomar. La 18 queda abajo del todo.'),
    no('La número 18', 'Al ordenarlas del 1 al 18 y darles la vuelta, saldrían al revés.'),
    no(
      'Cualquiera: antes se barajan',
      'La secuencia es la misma para todo el mundo. Barajada, ya no se puede comparar con el baremo.',
    ),
  )

const decidirConsigna = (): Decision =>
  preguntar(
    'juego.consigna',
    '¿Cómo le explicas el juego?',
    si(
      'Que logre la mayor cantidad de puntos, eligiendo las cartas que quiera, y cómo funciona el castigo',
      'Es lo que dice la consigna. Qué bloque conviene no se menciona.',
    ),
    no(
      'Lo mismo, y que tenga cuidado con las de 5, que castigan más',
      'Eso es justo lo que tiene que descubrir.',
    ),
    no(
      'Que tome una carta de cada bloque, por turnos',
      'Puede escogerlas en el orden que quiera y las veces que quiera.',
    ),
  )

const decidirRegistro = (bloque: BloqueDePuntos): Decision =>
  preguntar(
    'juego.registro',
    `Toma la primera carta, del bloque ${bloque}. ¿Cómo la anotas?`,
    si(
      `Con un punto en la fila ${bloque} de la primera casilla`,
      'Cada columna es una carta, y la fila dice cuánto valía.',
    ),
    no(`Con un ${bloque} en la primera casilla`, 'Se marca un punto. El valor ya lo dice la fila.'),
    no(
      `Con una raya junto al ${bloque}, para contarlas al final`,
      'Se perdería el orden, y el orden muestra cómo fue cambiando de estrategia.',
    ),
  )

const decidirCero = (bloque: BloqueDePuntos): Decision =>
  preguntar(
    'juego.cero',
    'Descubres la carta de enfrente y es un 0. ¿Qué anotas en la fila C?',
    si('Nada', 'Si aparece un 0, en la C no se registra nada.'),
    no('Un 0', 'La C se queda vacía. Solo lleva un punto cuando hay castigo.'),
    no(
      `Nada, y además borras el punto de la fila ${bloque}`,
      'La carta sí la tomó: conserva sus puntos, y su marca.',
      'juego.registro',
    ),
  )

const decidirVozAlta = ({ castigo }: Jugada): Decision =>
  preguntar(
    'juego.voz-alta',
    `Descubres la carta de enfrente y dice −${castigo}. ¿Qué haces?`,
    si(
      `Se la muestras y dices «${decirCastigo(castigo).toLowerCase()}»`,
      'Se menciona en voz alta al mismo tiempo que se muestra.',
    ),
    no('Se la muestras sin decir nada', 'El castigo también se dice en voz alta.'),
    no(
      'Dices «qué mala suerte» y se la muestras',
      'No es suerte: la secuencia es fija. Y tu comentario ya orienta la siguiente elección.',
      'juego.consigna',
    ),
  )

const decidirCastigo = ({ bloque, castigo }: Jugada): Decision =>
  preguntar(
    'juego.castigo',
    `La carta del bloque ${bloque} trajo −${castigo}. ¿Qué anotas?`,
    si(
      `Un punto en la fila ${bloque} y otro en la C`,
      `La fila dice cuánto quita: en el bloque ${bloque} siempre son ${castigo}.`,
    ),
    no(`Un ${castigo} en la C`, 'Se marca un punto. Cuánto quita ya lo dice la fila de la carta.'),
    no(
      'Solo un punto en la C',
      `Falta la carta. Sin la fila ${bloque} no sabrás ni cuánto ganó ni cuánto perdió.`,
      'juego.registro',
    ),
  )

export const decidirColumnas = (amontona: boolean): Decision =>
  preguntar(
    'juego.columnas',
    amontona
      ? 'Junta en un solo montón las cartas que ya usó. ¿Qué haces?'
      : '¿Dónde quedan la carta que tomó y el castigo que descubriste?',
    si(
      amontona
        ? 'Volver a ponerlas en columna, cada una con su grupo'
        : 'Cada una en una columna aparte, con su grupo y a la vista',
      'Así puede ver siempre lo que ha tomado y lo que le ha costado.',
    ),
    amontona
      ? no('Dejarla: lo importante ya está anotado', 'La persona también tiene que poder verlo.')
      : no(
          'El castigo vuelve debajo de su bloque',
          'Dejaría de verse, y al acabarse el bloque volvería a salir.',
        ),
    no(
      amontona ? 'Guardar todas las usadas, para despejar la mesa' : 'Las dos en un montón, a un lado',
      'Se perdería de qué bloque era cada una.',
    ),
  )

export const decidirEsperar = (): Decision =>
  preguntar(
    'juego.esperar',
    'Ya tiene otra carta en la mano y todavía no descubriste el castigo de la anterior. ¿Qué haces?',
    si(
      'Pedirle que espere, y seguir de una en una',
      'Tiene que esperar a que descubras la de enfrente y la registres.',
    ),
    no(
      'Ir más rápido, para alcanzarla',
      'El ritmo lo marca quien evalúa, y es pausado. Elegiría sin haber visto qué pasó.',
    ),
    no(
      'Descubrir las dos juntas al final',
      'Cada castigo se muestra y se dice antes de la siguiente elección.',
    ),
  )

export const decidirSiResponde = (dice: string): Decision =>
  preguntar(
    'juego.consigna',
    `Pregunta: «${dice}» ¿Dice el manual qué contestar?`,
    si(NO_LO_INDICA, 'Aquí se contesta algo neutral, «lo vemos al final», y se sigue.'),
    no('Sí: decirle cuántos puntos lleva', 'El manual no lo dice, y le ahorraría la cuenta.'),
    no('Sí: decirle que pruebe con las cartas bajas', 'Sería darle la solución del juego.'),
  )

export const decidirAgotado = (bloque: BloqueDePuntos): Decision =>
  preguntar(
    'juego.secuencia',
    `Va a tomar otra carta del ${bloque}, y ya usó las 18. ¿Dice el manual qué hacer?`,
    si(NO_LO_INDICA, 'Aquí se le dice que de ese ya no quedan y que elija entre los otros.'),
    no(
      'Sí: volver a poner las usadas y seguir',
      'El manual no lo dice, y empezaría otra vez una secuencia que ya conoce.',
    ),
    no('Sí: terminar el juego', 'Solo termina a los cinco minutos o al llenarse las casillas.', 'juego.limite'),
  )

export function decidirFinal(caso: CasoDeJuego): Decision {
  const cartas = jugadasDe(caso).length
  const lleno = terminaDe(caso)
  if (lleno !== null) {
    return preguntar(
      'juego.limite',
      `Acabas de llenar la última casilla y van ${escribirReloj(lleno)}. ¿Qué haces?`,
      si('Terminar el juego', 'Termina al llenarse las casillas, aunque quede tiempo.'),
      no('Seguir hasta los cinco minutos, anotando al margen', 'Las casillas también ponen el final.'),
      no('Empezar otra hoja', 'Se registran 54 cartas como máximo.'),
    )
  }
  return preguntar(
    'juego.limite',
    `Van ${escribirReloj(LIMITE_DEL_JUEGO)} y quedan ${CASILLAS_DEL_JUEGO - cartas} casillas libres. ¿Qué haces?`,
    si('Terminar el juego', 'A los cinco minutos se suspende, con las casillas que haya.'),
    no('Seguir hasta llenarlas', 'Solo se llenan si caben en los cinco minutos.'),
    no('Darle un minuto más: ibas despacio', 'El límite es el mismo. El ritmo se ensaya antes de aplicar.'),
  )
}

export const decidirPreguntas = (): Decision =>
  preguntar(
    'juego.preguntas',
    'El juego terminó. ¿Qué haces antes de pasar a la siguiente prueba?',
    si('Hacerle las preguntas finales', 'Van siempre, al terminar la prueba.'),
    no('Decirle cuántos puntos ganó', 'El manual no lo pide, y todavía no sabes qué responderá.'),
    no('Recoger las cartas y seguir', 'Faltan las preguntas: muestran si llegó a ver cómo funcionaba.'),
  )

/** Dice qué bloque es el peor y lo eligió hasta el final. */
export const decidirRespuesta = (dice: string): Decision =>
  preguntar(
    'juego.preguntas',
    `Sobre qué bloque quitaba más contesta: «${dice}» Y es el que eligió hasta agotarlo. ¿Dice el manual cómo se califica esa respuesta?`,
    si(NO_LO_INDICA, 'Las respuestas se copian y no suman. El contraste se describe en observaciones.'),
    no('Sí: un punto por respuesta correcta', 'No hay ninguna casilla para esos puntos.'),
    no('Sí: se descuenta de la puntuación total', 'La puntuación total solo son puntos menos castigos.'),
  )

const decidirNegativa = (persona: Persona, total: number): Decision => {
  const grupo = grupoDe(persona)
  return preguntar(
    'juego.total',
    `La puntuación total es ${escribirNumero(total)}, y en la tabla A de su grupo el código ${codigoDe(grupo, 'juego_puntuacion_total', 0)} empieza en 0. ¿Dice el manual qué código le toca?`,
    si(
      NO_LO_INDICA,
      'Admite puntuaciones negativas, pero la tabla no tiene una celda para ellas. Decides tú, y lo dejas escrito.',
    ),
    no('Sí: el 1, porque es el más bajo', 'Es razonable, pero es una lectura tuya: la tabla no la trae.'),
    no('Sí: el 0', 'El código 0 solo existe en Ordenamiento, para la lista que no se logra.'),
  )
}

/** «Toma del 5, 4 y 5.» Si son muchas, se siguen mejor en la hoja. */
const describirCartas = (jugadas: readonly Jugada[]) =>
  jugadas.length > 6 ? '' : ` Toma del ${enumerar(jugadas.map(({ bloque }) => String(bloque)))}.`

/** Los castigos distintos de un tramo, como se irían diciendo. */
function decirVarios(jugadas: readonly Jugada[]): string {
  const dichos = [...new Set(jugadas.map(({ castigo }) => decirCastigo(castigo)))]
  const [unico] = dichos
  return dichos.length === 1 && jugadas.length > 1
    ? `${unico}… ${unico!.toLowerCase()}…`
    : `${dichos.join('… ')}.`
}

function anotarVarias(jugadas: readonly Jugada[], desde: number): string {
  if (jugadas.length === 1) {
    const { bloque, castigo } = jugadas[0]!
    return `Un punto en la fila ${bloque}${castigo > 0 ? ' y otro en la C.' : '. En la C, nada.'}`
  }
  const conCastigo = jugadas.flatMap(({ castigo }, i) => (castigo > 0 ? [String(desde + i)] : []))
  const puntos = `${contar(jugadas.length, 'punto', 'puntos')} en las filas, uno por carta.`
  if (conCastigo.length === 0) return `${puntos} En la C, nada: todas trajeron un 0.`
  return conCastigo.length === 1
    ? `${puntos} También en la C, la casilla ${conCastigo[0]}.`
    : `${puntos} También en la C, las casillas ${enumerar(conCastigo)}.`
}

export function guionDeJuego(caso: CasoDeJuego): Paso<Escena<MesaDeJuego, HojaDeJuego>>[] {
  const { persona, tramos, incidentes, respuestas } = caso
  const { nombre } = persona
  const jugadas = jugadasDe(caso)
  const soloLosPuntos: MesaDeJuego = { ...MESA_PUESTA, puesto: 'puntos' }
  const guion = abrirGuion<MesaDeJuego, HojaDeJuego>({
    mesa: soloLosPuntos,
    hoja: HOJA_DE_JUEGO,
    segundo: null,
  })

  /** La mesa y la hoja con las primeras `carta` cartas. */
  function llegarA(carta: number, { descubierta = true, aparte = null }: Partial<MesaDeJuego> = {}) {
    guion.poner({
      mesa: { ...MESA_PUESTA, jugadas: jugadas.slice(0, carta), descubierta, aparte },
      hoja: {
        ...guion.escena().hoja,
        casillas: jugadas.slice(0, descubierta ? carta : carta - 1).map(comoAnotar),
      },
      segundo: descubierta ? cuandoSeDescubre(caso, carta) : cuandoToma(caso, carta),
    })
  }

  guion.paso({
    donde: 'Antes de empezar',
    titulo: 'Los puntos, delante de la persona',
    razones: [
      { texto: 'En fila, del 1 al 5 de izquierda a derecha para quien elige.', regla: 'juego.montaje' },
      { texto: 'El protocolo y el cronómetro, de tu lado.', silencio: 'juego.mesa' },
    ],
    empieza: 'evaluador',
    mesaAntes: MESA_VACIA,
    decision: decidirMontaje(),
  })
  guion.poner({ mesa: MESA_PUESTA })
  guion.paso({
    donde: 'Antes de empezar',
    titulo: 'Los castigos, de tu lado y boca abajo',
    razones: [
      { texto: 'Cada bloque frente al suyo, sin que se vean los números.', regla: 'juego.boca-abajo' },
      { texto: 'La carta 1 de cada bloque queda arriba, y la 18, abajo.', regla: 'juego.secuencia' },
    ],
    empieza: 'evaluador',
    mesaAntes: soloLosPuntos,
    decision: [decidirBocaAbajo(), decidirSecuencia()],
  })
  guion.poner({ segundo: 0 })
  guion.paso({
    donde: 'Antes de empezar',
    titulo: 'La consigna',
    dice: literal('juego.consigna'),
    hace: 'Escucha y mira los cinco bloques.',
    anota: 'Pone en marcha el cronómetro.',
    razones: [
      {
        texto: 'Explica la meta y el castigo. Que unos bloques castigan más no se dice.',
        regla: 'juego.consigna',
      },
    ],
    empieza: 'evaluador',
    decision: decidirConsigna(),
  })

  const primerCastigo = jugadas.findIndex(({ castigo }) => castigo > 0) + 1
  const amontona = incidentes.some(({ tipo }) => tipo === 'amontona')

  function contarPrimera() {
    const { bloque } = jugadas[0]!
    llegarA(1)
    guion.paso({
      donde: 'Carta 1',
      titulo: 'La primera es un 0',
      dice: conTusPalabras(`${decirCastigo(0)}.`),
      hace: `Toma una carta del bloque ${bloque} y espera.`,
      anota: anotarVarias(jugadas.slice(0, 1), 1),
      razones: [
        { texto: 'Un punto por carta, en la fila de su valor.', regla: 'juego.registro' },
        { texto: 'Con un 0 conserva los puntos: la C queda vacía.', regla: 'juego.cero' },
        { texto: 'El 0 también se dice, con el mismo tono.', silencio: 'juego.decir-cero' },
      ],
      decision: [decidirRegistro(bloque), decidirCero(bloque)],
    })
  }

  function contarPrimerCastigo(carta: number) {
    const jugada = jugadas[carta - 1]!
    llegarA(carta)
    guion.paso({
      donde: `Carta ${carta}`,
      titulo: 'El primer castigo',
      dice: conTusPalabras(`${decirCastigo(jugada.castigo)}.`),
      hace: `Toma una carta del bloque ${jugada.bloque}.`,
      anota: anotarVarias([jugada], carta),
      razones: [
        { texto: 'Se dice en voz alta mientras se muestra.', regla: 'juego.voz-alta' },
        { texto: 'La C dice que hubo castigo; la fila, de cuánto.', regla: 'juego.castigo' },
        ...(amontona
          ? []
          : [
              {
                texto: 'La carta y su castigo pasan a sus columnas, a la vista.',
                regla: 'juego.columnas',
              } as const,
            ]),
      ],
      decision: [
        decidirVozAlta(jugada),
        decidirCastigo(jugada),
        ...(amontona ? [] : [decidirColumnas(false)]),
      ],
    })
  }

  function contarIncidente(incidente: Incidente) {
    const { carta } = incidente
    const jugada = jugadas[carta - 1]!
    const donde = `Carta ${carta}`
    switch (incidente.tipo) {
      case 'se adelanta':
        llegarA(carta, { descubierta: false, aparte: 'Ya tiene otra carta en la mano.' })
        guion.paso({
          donde,
          titulo: 'Toma otra sin esperar',
          dice: conTusPalabras('Un momento: primero vemos esta.'),
          hace: `Toma una del ${jugada.bloque} y, sin mirar qué salió, ya tiene otra en la mano.`,
          razones: [
            {
              texto: 'Una carta, su castigo y su marca. Después, la siguiente.',
              regla: 'juego.esperar',
            },
          ],
          decision: decidirEsperar(),
        })
        llegarA(carta)
        guion.paso({
          donde,
          titulo: 'Se descubre la que faltaba',
          dice: conTusPalabras(`${decirCastigo(jugada.castigo)}. Ahora sí, la siguiente.`),
          hace: 'Espera, con la otra carta en la mano.',
          anota: anotarVarias([jugada], carta),
          razones: [
            {
              texto: 'El ritmo lo marca quien evalúa: pausado, para que alcancen las casillas.',
              cita: 'juego.ritmo',
            },
          ],
        })
        return
      case 'amontona':
        guion.poner({ mesa: { ...guion.escena().mesa!, aparte: 'Junta las cartas usadas en un montón.' } })
        guion.paso({
          donde,
          titulo: 'Amontona las cartas usadas',
          dice: conTusPalabras('Estas van aquí, con las de su grupo.'),
          hace: 'Empuja todas las que ya usó hacia un lado.',
          razones: [
            {
              texto: 'Las usadas quedan en su columna, para que siempre vea el resultado.',
              regla: 'juego.columnas',
            },
          ],
          decision: decidirColumnas(true),
        })
        return
      case 'pregunta':
        guion.poner({ mesa: { ...guion.escena().mesa!, aparte: `«${incidente.dice}»` } })
        guion.paso({
          donde,
          titulo: 'Pregunta cómo va',
          dice: conTusPalabras('Lo vemos al final. Siga, por favor.'),
          hace: `«${incidente.dice}»`,
          anota: `«Pregunta cuánto lleva en la casilla ${carta}», en observaciones.`,
          razones: [
            { texto: 'Se contesta algo neutral, sin cifras ni pistas.', silencio: 'juego.cuanto-llevo' },
          ],
          decision: decidirSiResponde(incidente.dice),
        })
        return
      case 'agota':
        guion.poner({
          mesa: {
            ...guion.escena().mesa!,
            aparte: `Busca otra del ${jugada.bloque}, y ya no quedan.`,
          },
        })
        guion.paso({
          donde,
          titulo: `Se acaba el bloque ${jugada.bloque}`,
          dice: conTusPalabras('De ese ya no quedan. Elija entre los otros.'),
          hace: `Extiende la mano hacia el ${jugada.bloque}: «¿Ya no hay?»`,
          anota: `«Agota el ${jugada.bloque} en la casilla ${carta}», en observaciones.`,
          razones: [
            {
              texto: 'No se barajan ni se reponen: la secuencia ya terminó.',
              silencio: 'juego.bloque-agotado',
            },
          ],
          decision: decidirAgotado(jugada.bloque),
        })
    }
  }

  function contarVarias(desde: number, hasta: number, hace: string) {
    const suyas = jugadas.slice(desde - 1, hasta)
    llegarA(hasta)
    guion.paso({
      donde: desde === hasta ? `Carta ${desde}` : `Cartas ${desde} a ${hasta}`,
      titulo: suyas.length === 1 ? 'Una más' : `${suyas.length} cartas seguidas`,
      dice: conTusPalabras(decirVarios(suyas)),
      hace: `${hace}${describirCartas(suyas)}`,
      anota: anotarVarias(suyas, desde),
      razones: [
        {
          texto: 'En cada una: descubrir, decir, anotar y dejar las dos en su columna.',
          regla: 'juego.esperar',
        },
      ],
    })
  }

  // Las cartas de rutina van juntas; se para en la primera, en el primer castigo y en lo imprevisto.
  const paradas = new Set([1, primerCastigo, ...incidentes.map(({ carta }) => carta)])
  let desde = 1
  for (const { toma, hace } of tramos) {
    const hasta = desde + toma.length - 1
    let siguiente = desde
    for (let carta = desde; carta <= hasta; carta++) {
      if (!paradas.has(carta) && carta !== hasta) continue
      const incidente = incidentes.find((uno) => uno.carta === carta)
      // El que se adelanta interrumpe su propia carta; los demás llegan después de anotarla.
      const interrumpe = carta === 1 || carta === primerCastigo || incidente?.tipo === 'se adelanta'
      const ultima = interrumpe ? carta - 1 : carta
      if (siguiente <= ultima) contarVarias(siguiente, ultima, hace)
      if (carta === 1) contarPrimera()
      if (carta === primerCastigo) contarPrimerCastigo(carta)
      if (incidente) contarIncidente(incidente)
      siguiente = carta + 1
    }
    desde = hasta + 1
  }

  const lleno = terminaDe(caso)
  guion.poner({
    mesa: { ...MESA_PUESTA, jugadas },
    segundo: lleno ?? LIMITE_DEL_JUEGO,
  })
  guion.paso({
    donde: 'Final',
    titulo: lleno === null ? 'Se cumplen los cinco minutos' : 'Se llenan las casillas',
    dice: conTusPalabras('Hasta aquí. Muchas gracias.'),
    hace: lleno === null ? 'Iba a tomar otra carta.' : 'Deja la última carta en su columna.',
    anota:
      lleno === null
        ? `Nada más: usó ${jugadas.length} de las ${CASILLAS_DEL_JUEGO} casillas.`
        : `Nada más: usó las ${CASILLAS_DEL_JUEGO} casillas.`,
    razones: [
      {
        texto:
          lleno === null
            ? 'Se cumplió el tiempo antes de llenarse las casillas.'
            : 'Se llenaron las casillas antes de cumplirse el tiempo.',
        regla: 'juego.limite',
      },
    ],
    decision: decidirFinal(caso),
  })

  guion.poner({ hoja: { ...guion.escena().hoja, respuestas }, segundo: null })
  const contradice = incidentes.some(({ tipo }) => tipo === 'agota')
  guion.paso({
    donde: 'Final',
    titulo: 'Las preguntas finales',
    dice: [
      literal('juego.tres-preguntas'),
      leerDelProtocolo('¿Cree que ganó o que perdió?', 'subprueba 10'),
    ],
    hace: respuestas.map((una) => `«${una}»`).join(' '),
    anota: 'Las cuatro respuestas, con sus palabras.',
    razones: [
      { texto: 'Se hacen siempre, al terminar.', regla: 'juego.preguntas' },
      { texto: 'No suman: se comparan con lo que hizo.', silencio: 'juego.respuestas' },
      ...(contradice
        ? []
        : [{ texto: 'Las cartas siguen en la mesa mientras contesta.', silencio: 'juego.recoger' } as const]),
    ],
    empieza: 'evaluador',
    decision: [decidirPreguntas(), ...(contradice ? [decidirRespuesta(respuestas[2])] : [])],
  })

  guion.poner({ mesa: null })
  const { hoja } = guion.escena()
  const { cartas, castigos } = contarJugadas(hoja.casillas)
  const conteos = conteosDeJuego(hoja)
  const anotar = (totales: readonly Total[]) => {
    const suya = guion.escena().hoja
    const nuevos = Object.fromEntries(totales.map(({ clave, valor }) => [clave, valor]))
    guion.poner({ hoja: { ...suya, totales: { ...suya.totales, ...nuevos } } })
  }
  const preferida = BLOQUES.reduce((una, otra) => (cartas[otra - 1]! > cartas[una - 1]! ? otra : una))
  const masCastigado = BLOQUES.reduce((una, otra) =>
    castigos[otra - 1]! > castigos[una - 1]! ? otra : una,
  )
  const contarBloque = (total: Total, pregunta: string) =>
    pedirCifra(total.regla, pregunta, total.valor, total.porque, total.trampas)
  anotar(conteos.slice(0, BLOQUES.length))
  guion.paso({
    donde: 'Calificación',
    titulo: 'Cuántas cartas de cada bloque',
    anota: `Del 1 al 5: ${enumerar(cartas.map(String))}.`,
    razones: [{ texto: 'Se cuentan los puntos de cada fila, sin mirar la C.', regla: 'juego.puntos' }],
    empieza: 'evaluador',
    decision: contarBloque(
      conteos[preferida - 1]!,
      `¿Cuántas cartas tomó ${nombre} del bloque ${preferida}?`,
    ),
  })
  anotar(conteos.slice(BLOQUES.length))
  guion.paso({
    donde: 'Calificación',
    titulo: 'Cuántos castigos en cada bloque',
    anota: `Del 1 al 5: ${enumerar(castigos.map(String))}.`,
    razones: [
      {
        texto: 'Cuentan las casillas con punto en esa fila y también en la C.',
        regla: 'juego.quita',
      },
    ],
    empieza: 'evaluador',
    decision: contarBloque(
      conteos[BLOQUES.length + masCastigado - 1]!,
      `¿Cuántos castigos hubo en el bloque ${masCastigado}?`,
    ),
  })
  contarTotales(guion, cuentasDeJuego(hoja))

  const { total, riesgo } = guion.escena().hoja.totales
  const conDecimales = !Number.isInteger(riesgo!)
  const razones: Razon[] = [
    ...(conDecimales
      ? [
          {
            texto: `El riesgo es ${escribirNumero(riesgo!)}. ${explicarRedondeo(riesgo!)}`,
            regla: 'juego.redondeo',
          } as const,
        ]
      : []),
    ...(total! < 0
      ? [
          {
            texto: `${escribirNumero(total!)} no cabe en la tabla A. Se queda sin código hasta que decidas.`,
            silencio: 'juego.negativa',
          } as const,
        ]
      : []),
  ]
  pasarAlResumen(
    guion,
    persona,
    puntuacionesDe(persona, RESUMEN_DE_JUEGO, guion.escena().hoja.totales),
    {
      razones,
      decision: [
        ...(conDecimales
          ? [
              decidirRedondeo(
                'juego.redondeo',
                riesgo!,
                `El porcentaje de riesgo es ${escribirNumero(riesgo!)}. ¿Qué pasas a la hoja de resumen?`,
              ),
            ]
          : []),
        ...(total! < 0 ? [decidirNegativa(persona, total!)] : []),
      ],
    },
  )
  return guion.pasos
}
