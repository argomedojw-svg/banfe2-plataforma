import { minimoDeHanoi, torreInicial, type DiscosDeHanoi, type Torres } from '../../motor'
import { contar, enumerar, escribirReloj } from '../../ui/textos'
import { contarTotales, pasarAlResumen, pasarASegundos } from '../cierre'
import { codigoDe, grupoDe, puntuacionesDe, type FilaDeResumen } from '../codigos'
import {
  abrirGuion,
  CALLA,
  conTusPalabras,
  literal,
  no,
  NO_LO_INDICA,
  pedirCifra,
  preguntar,
  si,
  type Escena,
} from '../guion'
import type { Decision, Dicho, Paso, Razon } from '../tipos'
import {
  clavesDe,
  leCorrespondenCuatro,
  limiteDe,
  nombreDeTarea,
  seguir,
  terminaLa,
  tramosDentro,
  type CasoDeHanoi,
  type MovimientoConHora,
  type TareaDeHanoi,
  type TramoDeHanoi,
} from './casos'
import {
  HOJA_DE_HANOI,
  rayar,
  rayasDe,
  totalesDeHanoi,
  trampasAlContar,
  type HojaDeHanoi,
  type Rayas,
} from './hoja'

export interface MesaDeHanoi {
  discos: DiscosDeHanoi
  /** Cómo está la torre. */
  torres: Torres
  /** De dónde viene y qué movió, para verlo otra vez. */
  recorrido?: {
    antes: Torres
    pasos: readonly MovimientoConHora[]
    /** El número que hace su primer movimiento. */
    desde: number
    /** Sin la lista: diría cuántos son y cuál es el error. */
    sinContar?: true
  }
}

/** Milisegundos entre un movimiento y el siguiente, al verlos en la mesa. */
export const POR_MOVIMIENTO = 620

export const RESUMEN_DE_HANOI: readonly FilaDeResumen[] = [
  { variable: 'hanoi3_movimientos', rotulo: '3 discos, movimientos', clave: 'movimientos-3' },
  { variable: 'hanoi3_tiempo', rotulo: '3 discos, tiempo', clave: 'tiempo-3' },
  { variable: 'hanoi4_movimientos', rotulo: '4 discos, movimientos', clave: 'movimientos-4' },
  { variable: 'hanoi4_tiempo', rotulo: '4 discos, tiempo', clave: 'tiempo-4' },
]

const SIN_DISCOS: Torres = { A: [], B: [], C: [], mano: [] }

export const TORRE_SIN_PONER: MesaDeHanoi = { discos: 3, torres: SIN_DISCOS }

export const torrePuesta = (discos: DiscosDeHanoi): MesaDeHanoi => ({
  discos,
  torres: torreInicial(discos),
})

const EN_MINUTOS: Record<number, string> = { 240: 'cuatro minutos', 300: 'cinco minutos' }

export function decidirTareas(caso: CasoDeHanoi): Decision {
  const { nombre, edad } = caso.persona
  const dos = 'La torre de tres discos y la de cuatro'
  const una = 'Solo la torre de tres discos'
  const ninguna = no('Ninguna: todavía no se aplica a su edad', 'La de tres discos empieza a los 6 años.')
  return leCorrespondenCuatro(caso)
    ? preguntar(
        'hanoi.edad',
        `${nombre} tiene ${edad} años. ¿Qué le aplicas?`,
        si(dos, 'Desde los 10 años son las dos.'),
        no(una, 'La de cuatro se añade desde los 10 años.'),
        ninguna,
      )
    : preguntar(
        'hanoi.edad',
        `${nombre} tiene ${edad} años. ¿Qué le aplicas?`,
        si(una, 'La de cuatro discos empieza a los 10 años.'),
        no(dos, 'La de cuatro empieza a los 10 años.'),
        ninguna,
      )
}

export const decidirColocacion = (): Decision =>
  preguntar(
    'hanoi.colocacion',
    'Tienes a la persona enfrente. ¿En qué poste pones los discos?',
    si('En el que te queda a la derecha', 'Es el primero de la izquierda para la persona.'),
    no('En el que te queda a la izquierda', 'Para la persona sería el último: ahí termina la torre.'),
    no('En el del medio', 'Empieza en un extremo y termina en el opuesto.'),
  )

const decidirConsigna = (): Decision =>
  preguntar(
    'hanoi.consigna',
    '¿Cómo le explicas la tarea?',
    si(
      'Pasar los discos al último poste, en el mismo orden, con las tres restricciones',
      'Es lo que dice la consigna. De cuántos movimientos hacen falta no habla.',
    ),
    no(
      'Lo mismo, y que lo haga en el menor número de movimientos',
      'Esa frase está en el capítulo 2. La consigna del capítulo 4 no la trae.',
    ),
    no(
      'Lo mismo, y que empiece llevando el pequeño al último poste',
      'Es la clave de la torre de tres: le resolverías el problema.',
    ),
  )

const decidirLimite = (caso: CasoDeHanoi): Decision => {
  const { nombre, edad } = caso.persona
  const cinco = limiteDe(caso, 3) === 300
  return preguntar(
    'hanoi.limite',
    `${nombre} tiene ${edad} años. ¿Cuánto tiempo le das en cada tarea?`,
    (cinco ? si : no)('Cinco minutos', cinco ? 'Es el límite con 6 y 7 años.' : 'Son cinco solo con 6 y 7 años.'),
    (cinco ? no : si)(
      'Cuatro minutos',
      cinco ? 'Son cuatro desde los 8 años.' : 'Es el límite desde los 8 años.',
    ),
    no('El que necesite, y se anota', 'La aplicación se suspende al cumplirse el límite.'),
  )
}

const decidirConsignaDeCuatro = (): Decision =>
  preguntar(
    'hanoi.consigna-4',
    'La torre de cuatro ya está en el primer poste. ¿Qué dices?',
    si('Que hará lo mismo, pero con cuatro discos', 'Es todo lo que dice el manual para esta tarea.'),
    no('Toda la consigna otra vez', 'El manual la reduce a una frase.'),
    no(
      'Que esta vez empiece por el poste del medio',
      'Es la clave de la torre de cuatro: le resolverías el problema.',
    ),
  )

const contarLasPrimeras = ({ movimientos }: TramoDeHanoi): Decision =>
  pedirCifra(
    'hanoi.movimientos',
    '¿Cuántas rayas llevas en Movimientos?',
    movimientos.length,
    'Una por cada paso de un poste a otro. El más pequeño se movió dos veces.',
    [{ valor: 2, porque: 'Contaste discos. El más pequeño se movió dos veces.' }],
  )

const decidirSiAyuda = (): Decision =>
  preguntar(
    'hanoi.movimientos',
    'Llevó los tres pequeños a la meta y el grande ya no cabe. ¿Qué haces?',
    si('Seguir anotando, sin decir nada', 'No rompió ninguna regla. Lo que haga para volver también cuenta.'),
    no('Pedirle que empiece de nuevo y contar desde cero', 'Todos los movimientos cuentan, también los que no le sirvieron.'),
    no('Decirle que el grande va primero al medio', 'Es una pista: le dirías cómo se resuelve.', 'hanoi.consigna'),
  )

const contarIdaYVuelta = (): Decision =>
  pedirCifra(
    'hanoi.movimientos',
    'Lleva el más pequeño al primer poste y lo regresa a donde estaba. ¿Cuántas rayas haces?',
    2,
    'Son dos pasos de un poste a otro, aunque todo quede igual.',
    [
      { valor: 0, porque: 'La torre quedó igual, pero el disco se movió dos veces.' },
      { valor: 1, porque: 'Ir y volver son dos movimientos.' },
    ],
  )

const decidirTipo1 = (): Decision =>
  preguntar(
    'hanoi.tipo-1',
    'Lleva los dos discos pequeños juntos al último poste. ¿Qué anotas?',
    si('Un movimiento y un error tipo 1', 'Fue un solo paso, y en él movió más de un disco.'),
    no('Un movimiento y dos errores tipo 1', 'Se cuenta uno cada vez, no uno por disco.'),
    no('Solo el error: ese movimiento no vale', 'También es un movimiento. Se anotan todos.', 'hanoi.movimientos'),
  )

const decidirTipo2 = (): Decision =>
  preguntar(
    'hanoi.tipo-2',
    'Deja el disco grande encima del más pequeño. ¿Qué anotas?',
    si('Un movimiento y un error tipo 2', 'Puso un disco encima de otro más pequeño.'),
    no('Un movimiento y un error tipo 1', 'El tipo 1 es mover más de un disco a la vez. Aquí llevó uno.'),
    no('Nada: esperas a ver si lo corrige', 'El error ya ocurrió. Se cuenta aunque lo arregle enseguida.'),
  )

/** Lo que se puede decir cuando rompe una regla. */
export const decidirSiRecuerda = (): Decision =>
  preguntar(
    'hanoi.consigna',
    'Rompe una de las reglas mientras mueve los discos. ¿Dice el manual qué decirle?',
    si(NO_LO_INDICA, 'Aquí se le recuerda solo la regla que rompió, con las palabras de la consigna.'),
    no('Sí: que devuelva los discos a donde estaban', 'No lo dice, y le corregirías el movimiento.'),
    no('Sí: nada, para no interrumpir', 'Tampoco lo dice, y podría seguir con una torre imposible.'),
  )

export const decidirEnLaMano = (): Decision =>
  preguntar(
    'hanoi.tipo-1',
    'Levanta el más pequeño y, sin soltarlo, pasa el mediano a la meta. ¿Dice el manual de qué tipo es ese error?',
    si(NO_LO_INDICA, 'La consigna lo prohíbe, y solo se definen dos tipos. Aquí se anota como tipo 1 y se describe.'),
    no('Sí: es del tipo 1', 'Es el que más se le parece, y así se anota aquí. Pero el manual no lo dice.'),
    no('Sí: es del tipo 2', 'El tipo 2 es poner un disco encima de otro más pequeño. Aquí no ocurrió.'),
  )

const contarConLaMano = (): Decision =>
  pedirCifra(
    'hanoi.movimientos',
    'Levantó el pequeño, pasó el mediano y dejó el pequeño encima. ¿Cuántas rayas son?',
    2,
    'Una por el mediano y otra por el pequeño, cuando quedan en un poste.',
    [
      { valor: 3, porque: 'Levantar un disco todavía no es un movimiento. Cuenta cuando queda en un poste.' },
      { valor: 1, porque: 'Son dos discos, y cada uno llegó a un poste distinto del que tenía.' },
    ],
  )

const decidirAlLimite = (faltan: number, limite: number): Decision =>
  preguntar(
    'hanoi.limite',
    `Van ${escribirReloj(limite)} y le faltan ${faltan} movimientos. ¿Qué haces?`,
    si('Detener la tarea', `A los ${EN_MINUTOS[limite]} se suspende.`),
    no('Dejar que termine', 'El límite no depende de lo que falte.'),
    no('Detenerla y terminar tú la torre, para que vea cómo era', 'Le enseñarías la solución. El manual no lo prevé.'),
  )

export const decidirSuspendida = (movimientos: number, limite: number): Decision =>
  preguntar(
    'hanoi.movimientos',
    `Hizo ${movimientos} movimientos y la torre quedó sin terminar. ¿Dice el manual qué se anota?`,
    si(NO_LO_INDICA, `Aquí, los ${movimientos}, ${limite} en Tiempo y «suspendida» al lado.`),
    no('Sí: un cero', 'No lo dice, y parecería que no movió ningún disco.'),
    no('Sí: 999', 'El 999 es para la tarea que no se realiza. Esta la hizo hasta donde pudo.'),
  )

const decidirSiSeUsa = (movimientos: number, codigo: number): Decision =>
  preguntar(
    'hanoi.movimientos',
    `Con ${movimientos} movimientos le toca un código ${codigo}, y la torre quedó sin terminar. ¿Dice el manual si se usa?`,
    si(NO_LO_INDICA, 'Los define «hasta llegar a la meta», y no llegó. Decides tú y lo dejas escrito.'),
    no(`Sí: ${movimientos} es lo que hizo`, 'Se cuentan hasta llegar a la meta. Deteniéndose antes saldría mejor todavía.'),
    no('Sí: se pone el 1, porque no terminó', 'Es una lectura posible, pero el manual no la trae.'),
  )

const frenteAlMinimo = (discos: DiscosDeHanoi, movimientos: number): Decision => {
  const minimo = minimoDeHanoi(discos)
  return pedirCifra(
    'hanoi.minimo',
    `Hizo la torre de ${discos} en ${movimientos} movimientos. ¿Cuántos pasan del mínimo?`,
    movimientos - minimo,
    `Con ${discos} discos el mínimo es ${minimo}: ${movimientos} − ${minimo} = ${movimientos - minimo}.`,
    discos === 4
      ? [
          {
            valor: movimientos - 14,
            porque: 'Restaste 14, que es lo impreso. Con 14 la torre no se puede terminar: el mínimo es 15.',
          },
          { valor: movimientos - 7, porque: 'El 7 es el mínimo de la torre de tres.' },
        ]
      : [{ valor: movimientos - 3, porque: 'Restaste los discos. El mínimo de la torre de tres es 7.' }],
  )
}

/** Con las palabras de la consigna, solo la regla que rompió. */
function recordar({ tipo1, tipo2 }: MovimientoConHora): Dicho {
  if (tipo1) return conTusPalabras('Recuerde: no puede tomar más de un disco a la vez.')
  return conTusPalabras(
    tipo2
      ? 'Recuerde: un disco chico no puede estar debajo de uno más grande.'
      : 'Recuerde: no puede tener un disco en la mano y pasar otro.',
  )
}

function explicarError({ tipo1, tipo2 }: MovimientoConHora): Razon[] {
  if (tipo1) return [{ texto: 'Movió dos discos a la vez.', regla: 'hanoi.tipo-1' }]
  if (tipo2) return [{ texto: 'Un disco quedó encima de otro más pequeño.', regla: 'hanoi.tipo-2' }]
  return [
    { texto: 'El manual no dice de qué tipo es. Aquí, tipo 1.', silencio: 'hanoi.en-la-mano' },
  ]
}

function describirRayas({ movimientos, tipo1, tipo2 }: Rayas): string {
  const filas = [
    `${contar(movimientos, 'raya', 'rayas')} en Movimientos`,
    ...(tipo1 > 0 ? [`${tipo1} en Error tipo 1`] : []),
    ...(tipo2 > 0 ? [`${tipo2} en Error tipo 2`] : []),
  ]
  return `${enumerar(filas)}.`
}

export function guionDeHanoi(caso: CasoDeHanoi): Paso<Escena<MesaDeHanoi, HojaDeHanoi>>[] {
  const { persona, tareas } = caso
  const guion = abrirGuion<MesaDeHanoi, HojaDeHanoi>({
    mesa: TORRE_SIN_PONER,
    hoja: HOJA_DE_HANOI,
    segundo: null,
  })
  const seSuspende = (tarea: TareaDeHanoi) => terminaLa(tarea) > limiteDe(caso, tarea.discos)
  const algunaSeSuspende = tareas.some(seSuspende)
  let yaSeRecordo = false

  guion.poner({ mesa: torrePuesta(3), hoja: { ...HOJA_DE_HANOI, abierta: 3 } })
  guion.paso({
    donde: 'Antes de empezar',
    titulo: 'La torre, a la izquierda de la persona',
    hace: 'Mira los postes y los discos.',
    razones: [
      { texto: 'El grande abajo, en el primer poste para quien la va a mover.', regla: 'hanoi.colocacion' },
      { texto: 'El cuarto disco, guardado.', silencio: 'hanoi.mesa' },
    ],
    empieza: 'evaluador',
    decision: [decidirTareas(caso), decidirColocacion()],
  })

  function contarTramo(tarea: TareaDeHanoi, tramo: TramoDeHanoi, esElPrimero: boolean) {
    const { discos } = tarea
    const todos = seguir(tarea)
    const suyos = todos.filter(
      ({ segundo }) =>
        segundo >= tramo.desde &&
        segundo <= tramo.desde + tramo.cada * (tramo.movimientos.length - 1),
    )
    const primero = todos.indexOf(suyos[0]!)
    const antes = todos[primero - 1]?.quedan ?? torreInicial(discos)
    const hasta = (clave: (uno: MovimientoConHora) => boolean) =>
      suyos.filter(clave).length
    const nuevas: Rayas = {
      movimientos: hasta(({ cuenta }) => cuenta),
      tipo1: hasta(({ tipo1, conOtroEnLaMano }) => tipo1 || conOtroEnLaMano),
      tipo2: hasta(({ tipo2 }) => tipo2),
    }
    const { hoja } = guion.escena()
    const llevaba = hoja.rayas[discos]
    const error = suyos.find((uno) => uno.tipo1 || uno.tipo2 || uno.conOtroEnLaMano)
    const recorrido = {
      antes,
      pasos: suyos,
      desde: todos.slice(0, primero).filter(({ cuenta }) => cuenta).length + 1,
    }
    const mesa: MesaDeHanoi = { discos, torres: suyos.at(-1)!.quedan, recorrido }
    guion.poner({
      mesa,
      hoja: rayar(hoja, discos, {
        movimientos: llevaba.movimientos + nuevas.movimientos,
        tipo1: llevaba.tipo1 + nuevas.tipo1,
        tipo2: llevaba.tipo2 + nuevas.tipo2,
      }),
      segundo: suyos.at(-1)!.segundo,
    })
    guion.paso({
      donde: nombreDeTarea(discos),
      titulo: tramo.titulo,
      dice: error ? recordar(error) : CALLA,
      hace: tramo.hace,
      anota: describirRayas(nuevas),
      mesaAntes: { ...mesa, recorrido: { ...recorrido, sinContar: true } },
      dura: (suyos.length + 1) * POR_MOVIMIENTO,
      razones: [
        ...(error
          ? [
              ...explicarError(error),
              ...(yaSeRecordo
                ? []
                : [
                    {
                      texto: 'Se le recuerda la regla, sin corregirle el movimiento.',
                      silencio: 'hanoi.incumple',
                    } as const,
                  ]),
            ]
          : tramo.duda
            ? [
                {
                  texto: 'Cuentan también los que no le sirven y los que deshacen.',
                  silencio: 'hanoi.deshacer',
                } as const,
              ]
            : esElPrimero
              ? [{ texto: 'Una raya cuando el disco queda en el poste.', silencio: 'hanoi.contar' } as const]
              : [{ texto: 'Una raya por movimiento.', regla: 'hanoi.movimientos' } as const]),
      ],
      decision: [
        ...(esElPrimero && !error && caso.dificultad === 'Sin complicaciones'
          ? [contarLasPrimeras(tramo)]
          : []),
        ...(error?.tipo1 ? [decidirTipo1()] : []),
        ...(error?.tipo2 ? [decidirTipo2()] : []),
        ...(error?.conOtroEnLaMano ? [decidirEnLaMano(), contarConLaMano()] : []),
        ...(error && !yaSeRecordo ? [decidirSiRecuerda()] : []),
        ...(tramo.duda === 'va mal' ? [decidirSiAyuda()] : []),
        ...(tramo.duda === 'regresa' ? [contarIdaYVuelta()] : []),
      ],
    })
    if (error) yaSeRecordo = true
  }

  for (const tarea of tareas) {
    const { discos } = tarea
    const limite = limiteDe(caso, discos)
    const primera = tarea === tareas[0]
    guion.poner({
      mesa: torrePuesta(discos),
      hoja: { ...guion.escena().hoja, abierta: discos },
      segundo: 0,
    })
    guion.paso({
      donde: nombreDeTarea(discos),
      titulo: primera ? 'La consigna' : 'La segunda tarea',
      dice: literal(primera ? 'hanoi.consigna' : 'hanoi.consigna-4'),
      hace: primera ? 'Escucha y sigue con la vista lo que señalas.' : 'Asiente y mira la torre nueva.',
      anota: 'Pone en marcha el cronómetro.',
      razones: primera
        ? [
            { texto: 'La meta y las tres restricciones, señalando los postes.', regla: 'hanoi.consigna' },
            { texto: `Tiene ${EN_MINUTOS[limite]}.`, regla: 'hanoi.limite' },
          ]
        : [
            { texto: 'Una sola frase, con la torre ya colocada.', regla: 'hanoi.consigna-4' },
            { texto: 'Otra vez desde cero: cada tarea tiene su tiempo.', regla: 'hanoi.limite' },
          ],
      empieza: 'evaluador',
      mesaAntes: torrePuesta(discos),
      decision: primera
        ? [decidirConsigna(), ...(algunaSeSuspende ? [] : [decidirLimite(caso)])]
        : decidirConsignaDeCuatro(),
    })
    tramosDentro(caso, tarea).forEach((tramo, i) => contarTramo(tarea, tramo, primera && i === 0))
    const { mesa, hoja } = guion.escena()
    if (!seSuspende(tarea)) {
      const tiempo = terminaLa(tarea)
      guion.poner({
        mesa: { discos, torres: mesa!.torres },
        hoja: { ...hoja, totales: { ...hoja.totales, [`tiempo-${discos}`]: tiempo } },
      })
      guion.paso({
        donde: nombreDeTarea(discos),
        titulo: 'La torre está completa',
        dice: CALLA,
        hace: 'Suelta el último disco.',
        anota: `${tiempo} en Tiempo.`,
        razones: [
          {
            texto: `El cronómetro se detiene en ${escribirReloj(tiempo)}, y se anota en segundos.`,
            regla: 'hanoi.tiempo',
          },
        ],
        // Por debajo del minuto no hay nada que convertir.
        decision: tiempo < 60 ? [] : pasarASegundos('hanoi.tiempo', tiempo),
      })
      continue
    }

    const { movimientos } = rayasDe(caso, tarea)
    guion.poner({
      mesa: { discos, torres: mesa!.torres },
      hoja: { ...hoja, totales: { ...hoja.totales, [`tiempo-${discos}`]: limite } },
      segundo: limite,
    })
    guion.paso({
      donde: nombreDeTarea(discos),
      titulo: `Se cumplen los ${EN_MINUTOS[limite]}`,
      dice: conTusPalabras('Dejémoslo aquí. Muchas gracias.'),
      hace: '«Ya casi estaba…»',
      anota: `${limite} en Tiempo, y «suspendida» al lado.`,
      razones: [
        { texto: 'Se suspende aunque falte poco.', regla: 'hanoi.limite' },
        {
          texto: 'Lo hecho hasta ahí y el límite como tiempo. El manual no lo aclara.',
          silencio: 'hanoi.suspendida',
        },
      ],
      decision: [
        decidirAlLimite(seguir(tarea).filter(({ segundo }) => segundo > limite).length, limite),
        decidirSuspendida(movimientos, limite),
      ],
    })
  }

  guion.poner({ mesa: null, hoja: { ...guion.escena().hoja, abierta: null }, segundo: null })
  const discosDe = tareas.map(({ discos }) => discos)
  contarTotales(
    guion,
    totalesDeHanoi(discosDe, guion.escena().hoja).map((total) => {
      const tarea = tareas.find(({ discos }) => total.clave === `movimientos-${discos}`)
      return tarea ? { ...total, trampas: [...trampasAlContar(caso, tarea), ...(total.trampas ?? [])] } : total
    }),
  )

  const ultima = tareas.at(-1)!
  const { movimientos } = clavesDe(caso, ultima)
  if (!algunaSeSuspende) {
    const minimo = minimoDeHanoi(ultima.discos)
    guion.paso({
      donde: 'Calificación',
      titulo: 'Frente al mínimo',
      anota: 'Nada: el mínimo no se resta.',
      razones: [
        {
          texto:
            ultima.discos === 4
              ? `Con cuatro discos son ${minimo}, aunque el manual y el protocolo impriman 14.`
              : `Con tres discos son ${minimo}. Sirve para leer el número.`,
          regla: 'hanoi.minimo',
        },
      ],
      empieza: 'evaluador',
      decision: frenteAlMinimo(ultima.discos, movimientos),
    })
  }
  pasarAlResumen(
    guion,
    persona,
    puntuacionesDe(persona, RESUMEN_DE_HANOI, guion.escena().hoja.totales),
    algunaSeSuspende
      ? {
          razones: [
            {
              texto: `Los ${movimientos} movimientos son de una torre sin terminar: pocos, porque no llegó al final.`,
              silencio: 'hanoi.suspendida',
            },
          ],
          decision: [
            decidirSiSeUsa(
              movimientos,
              codigoDe(grupoDe(persona), 'hanoi4_movimientos', movimientos)!,
            ),
          ],
        }
      : {},
  )
  return guion.pasos
}
