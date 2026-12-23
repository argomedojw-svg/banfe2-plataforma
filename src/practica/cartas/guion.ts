import { nombrarCarta } from '../../contenido/laminas/cartas'
import type { IdRegla } from '../../contenido/reglas'
import {
  ACIERTOS_POR_SERIE,
  CARTAS_BASE,
  contarCartas,
  SECUENCIA,
  type CalificacionCartas,
  type ClaseAdmitida,
  type ClaseDeError,
  type EnsayoDeCartas,
  type Letra,
  type Variable,
} from '../../motor'
import { contar, enumerar, escribirReloj } from '../../ui/textos'
import { codigoDe, grupoDe, nombrarGrupo } from '../codigos'
import type { Decision, Elegidas, Opcion, Paso, Razon } from '../tipos'
import { type CasoDeCartas, type Jugada } from './casos'
import { enMinuscula, NOMBRE_DE_CRITERIO } from './marcas'

/** Las casillas del pie de la hoja de registro. */
export interface PieDeCartas {
  aciertos: number | null
  errores: number | null
  perseveraciones: number | null
  diferidas: number | null
  mantenimiento: number | null
  tiempo: number | null
}

/** Las seis están impresas en el protocolo. A la hoja de resumen pasan todas menos los errores. */
export const CASILLAS_DEL_PIE = [
  ['aciertos', 'Aciertos'],
  ['errores', 'Errores'],
  ['perseveraciones', 'Perseveraciones'],
  ['diferidas', 'Perseveraciones diferidas'],
  ['mantenimiento', 'Errores de mantenimiento'],
  ['tiempo', 'Tiempo, en segundos'],
] as const satisfies readonly (readonly [keyof PieDeCartas, string])[]

export interface EscenaDeCartas {
  /** Cartas ya colocadas. */
  puestas: number
  segundo: number
  pie: PieDeCartas
}

export const PIE_EN_BLANCO: PieDeCartas = {
  aciertos: null,
  errores: null,
  perseveraciones: null,
  diferidas: null,
  mantenimiento: null,
  tiempo: null,
}

export const CLASES: readonly ClaseDeError[] = [
  'error',
  'perseveracion',
  'diferida',
  'mantenimiento',
]

export const NOMBRE_DE_CLASE: Record<ClaseDeError, string> = {
  error: 'Error',
  perseveracion: 'Perseveración',
  diferida: 'Perseveración diferida',
  mantenimiento: 'Error de mantenimiento',
}

/** Para escribirla al lado de la fila, donde el papel deja poco sitio. */
export const SIGLA_DE_CLASE: Record<ClaseDeError, string> = {
  error: 'E',
  perseveracion: 'P',
  diferida: 'PD',
  mantenimiento: 'M',
}

export const REGLA_DE_CLASE: Record<ClaseDeError, IdRegla> = {
  error: 'cartas.error',
  perseveracion: 'cartas.perseveracion',
  diferida: 'cartas.diferida',
  mantenimiento: 'cartas.mantenimiento',
}

export const VARIABLES_DE_CARTAS = [
  { variable: 'cartas_aciertos', rotulo: 'Aciertos', casilla: 'aciertos' },
  { variable: 'cartas_perseveraciones', rotulo: 'Perseveraciones', casilla: 'perseveraciones' },
  {
    variable: 'cartas_perseveraciones_diferidas',
    rotulo: 'Perseveraciones diferidas',
    casilla: 'diferidas',
  },
  { variable: 'cartas_mantenimiento', rotulo: 'Errores de mantenimiento', casilla: 'mantenimiento' },
  { variable: 'cartas_tiempo', rotulo: 'Tiempo', casilla: 'tiempo' },
] as const satisfies readonly { variable: Variable; rotulo: string; casilla: keyof PieDeCartas }[]

/** Lo que suele elegir quien califica si nadie dice otra cosa: la primera clase que cumple. */
export function elegidasPorDefecto({ jugadas }: CasoDeCartas): Elegidas {
  return Object.fromEntries(
    jugadas
      .filter(({ clases }) => clases.length > 1)
      .map(({ numero, clases }) => [
        numero,
        clases.find(({ clase }) => clase !== 'diferida')?.clase ?? 'diferida',
      ]),
  )
}

export function pieDe(caso: CasoDeCartas, elegidas: Elegidas): PieDeCartas {
  const { porDecidir: _, ...conteo } = contarCartas(caso.jugadas, elegidas)
  return { ...conteo, tiempo: caso.segundos }
}

function nombrarBase(monton: number): string {
  const nombre = nombrarCarta(CARTAS_BASE[monton]!).replace(/^\d /, '')
  return monton === 0 ? `el ${nombre}` : `los ${nombre}`
}

const enlazar = (letras: readonly Letra[]) => enumerar(letras.map((letra) => enMinuscula(letra)))

/** Por qué un ensayo cabe en una clase, con los números de carta en los que se apoya. */
export function explicarClase(
  { numero, seguidos, tachadas, criterio }: EnsayoDeCartas,
  { clase, desde }: ClaseAdmitida,
): string {
  switch (clase) {
    case 'error':
      if (tachadas.includes('O')) {
        return 'No coincide en color, forma ni número. Con la O tachada, siempre es error.'
      }
      return `No coincide en ${criterio ? enMinuscula(criterio) : 'el criterio'}, no repite un criterio equivocado reciente ni rompe una racha de tres aciertos.`
    case 'perseveracion':
      return `Repite el criterio equivocado de la carta anterior, la ${desde}.`
    case 'diferida':
      return `Vuelve a un criterio equivocado de la carta ${desde}, ${numero - (desde ?? numero)} antes, que la anterior no usó.`
    case 'mantenimiento':
      return `Llevaba ${seguidos} aciertos seguidos y suelta el criterio correcto.`
  }
}

function decisionDeClase(jugada: Jugada): Decision {
  const { numero, clases, seguidos, tachadas } = jugada
  const admitida = (clase: ClaseDeError) => clases.find((una) => una.clase === clase)
  const porQueNo: Record<ClaseDeError, string> = {
    error: `Cumple una definición más precisa: ${enumerar(clases.map(({ clase }) => NOMBRE_DE_CLASE[clase].toLowerCase()))}.`,
    perseveracion: tachadas.includes('O')
      ? 'Con la O tachada se califica como error, aunque se repita.'
      : 'La carta anterior no se equivocó con ese mismo criterio.',
    diferida: admitida('perseveracion')
      ? 'El criterio equivocado es el de la carta inmediatamente anterior: eso es perseverar.'
      : 'Ninguna de las cuatro cartas anteriores tiene tachado ese criterio.',
    mantenimiento: jugada.trasElCambio
      ? 'Venía de una racha, pero el criterio acaba de cambiar: no lo soltó, dejó de valer.'
      : `Hacen falta al menos tres aciertos seguidos y llevaba ${seguidos}.`,
  }
  const doble = clases.length > 1
  const opciones: Opcion[] = CLASES.map((clase) => {
    const esta = admitida(clase)
    return {
      texto: NOMBRE_DE_CLASE[clase],
      porque: esta
        ? explicarClase(jugada, esta) +
          (doble ? ' Cumple dos definiciones: el manual pide elegir una y no dice cuál.' : '')
        : porQueNo[clase],
      ...(esta && { correcta: true as const }),
      ...(esta && doble && { elige: { [numero]: clase } }),
    }
  })
  return {
    tipo: 'opcion',
    regla: doble ? 'cartas.elegir' : REGLA_DE_CLASE[clases[0]!.clase],
    pregunta: doble ? '¿De qué clase es? Aquí caben dos: elige una.' : '¿De qué clase es este error?',
    opciones,
  }
}

function razonesDeAcierto(jugada: Jugada): Razon[] {
  const { criterio, subrayadas, abreSerie, acierto, numero } = jugada
  if (!criterio) return []
  const razones: Razon[] = []
  if (abreSerie) {
    razones.push({
      texto: `Empieza la serie de ${NOMBRE_DE_CRITERIO[criterio]}: se encierra la ${criterio}.`,
      regla: 'cartas.circulo',
    })
  }
  razones.push(
    subrayadas.length > 0
      ? {
          texto: `Coincide en ${enMinuscula(criterio)}, el criterio en curso, y también en ${enlazar(subrayadas)}. Lo segundo solo se subraya.`,
          regla: 'cartas.coincidencias',
        }
      : {
          texto: `Coincide en ${enMinuscula(criterio)}, el criterio en curso. No se dice nada.`,
          regla: 'cartas.respuesta',
        },
  )
  if (acierto === ACIERTOS_POR_SERIE) {
    razones.push({
      texto: `Es el décimo acierto, en la carta ${numero}. Desde la siguiente vale otro criterio.`,
      regla: 'cartas.cambio',
    })
  }
  return razones
}

function razonesDeError(jugada: Jugada, elegida: ClaseDeError): Razon[] {
  const { clases, tachadas, trasElCambio, criterio, abreSerie } = jugada
  const razones: Razon[] = []
  if (abreSerie && criterio) {
    razones.push({
      texto: `Empieza la serie de ${NOMBRE_DE_CRITERIO[criterio]}: se encierra la ${criterio}, aunque falle.`,
      regla: 'cartas.circulo',
    })
  }
  if (tachadas.length > 1) {
    razones.push({
      texto: `Coincide en ${enlazar(tachadas)} y no se sabe cuál usó: se tachan las dos sin preguntar. Es un solo error.`,
      regla: 'cartas.no-preguntar',
    })
  }
  for (const admitida of clases) {
    razones.push({
      texto: explicarClase(jugada, admitida),
      regla: tachadas.includes('O') ? 'cartas.otro' : REGLA_DE_CLASE[admitida.clase],
    })
  }
  if (clases.length > 1) {
    razones.push({
      texto: `Cumple dos definiciones y solo puede contar en una. Aquí se elige «${NOMBRE_DE_CLASE[elegida]}», pero la otra también valdría.`,
      silencio: 'cartas.cual-elegir',
    })
  }
  if (trasElCambio) {
    razones.push({
      texto: 'Venía de tres o más aciertos, pero el criterio acaba de cambiar.',
      silencio: 'cartas.tras-el-cambio',
    })
  }
  return razones
}

function escribirAnotacion(jugada: Jugada, elegida: ClaseDeError | null): string {
  const { criterio, abreSerie, acierto, subrayadas, tachadas } = jugada
  const partes = [
    abreSerie && criterio && `Círculo en la ${criterio}.`,
    acierto !== null && criterio && `Diagonal en la ${criterio}.`,
    subrayadas.length > 0 && `Subraya la ${enumerar(subrayadas)}.`,
    tachadas.length > 0 && `X en la ${enumerar(tachadas)}.`,
    acierto !== null && `A la derecha, ${acierto}.`,
    elegida && `${NOMBRE_DE_CLASE[elegida]}.`,
  ]
  return partes.filter(Boolean).join(' ')
}

function decisionDelCambio(jugada: Jugada, siguiente: Letra): Decision {
  const porque = `Al décimo acierto se pasa a ${NOMBRE_DE_CRITERIO[siguiente]} sin decir nada: lo descubrirá por tu respuesta.`
  return {
    tipo: 'opcion',
    regla: 'cartas.cambio',
    pregunta: `Lleva ${jugada.acierto} aciertos en esta serie. ¿Qué haces antes de la carta ${jugada.numero + 1}?`,
    opciones: [
      {
        texto: `Le dices que ahora la regla es otra`,
        regla: 'cartas.no-avisar',
        porque: 'No se notifica el cambio: debe deducirlo de tu «incorrecto».',
      },
      {
        texto: `Pasas a ${NOMBRE_DE_CRITERIO[siguiente]} en silencio`,
        correcta: true,
        porque,
      },
      {
        texto: 'Sigues igual hasta que haga diez seguidos',
        porque: 'Los diez aciertos valen seguidos o no: el manual dice «continua o interrumpida».',
      },
    ],
  }
}

const DOS_TACHADAS: Decision = {
  tipo: 'opcion',
  regla: 'cartas.no-preguntar',
  pregunta: 'Tachaste dos letras y no sabes en cuál se fijó. ¿Qué haces?',
  opciones: [
    {
      texto: 'Preguntarle en qué se fijó',
      porque: 'No se pregunta qué criterio usa: en vez de eso se tachan los dos.',
    },
    {
      texto: 'Dejar solo la que te parezca más probable',
      porque: 'No puedes saberlo, y no hace falta: se tachan los dos.',
    },
    {
      texto: 'Dejar las dos y contar un solo error',
      correcta: true,
      porque: 'Se tachan los dos criterios sin preguntar, y el ensayo cuenta como un error.',
    },
  ],
}

const NOMBRE_DE_CASILLA = {
  aciertos: 'aciertos',
  perseveraciones: 'perseveraciones',
  diferidas: 'perseveraciones diferidas',
  mantenimiento: 'errores de mantenimiento',
} as const

function decisionDeConteo(
  casilla: keyof typeof NOMBRE_DE_CASILLA,
  conteo: CalificacionCartas,
): Decision {
  const { perseveraciones, diferidas, errores, mantenimiento } = conteo
  const fallos = perseveraciones + diferidas + errores + mantenimiento
  return {
    tipo: 'numero',
    regla: 'cartas.conteo',
    pregunta: `¿Cuántos ${NOMBRE_DE_CASILLA[casilla]} hay en la hoja?`.replace(
      'Cuántos perseveraciones',
      'Cuántas perseveraciones',
    ),
    correcto: conteo[casilla],
    porque: `En la hoja hay ${conteo[casilla]}.`,
    trampas:
      casilla === 'perseveraciones' && diferidas > 0
        ? [
            {
              valor: perseveraciones + diferidas,
              porque: 'Sumaste también las diferidas, que tienen su propia casilla.',
            },
            { valor: fallos, porque: 'Esos son todos los errores juntos.' },
          ]
        : casilla === 'diferidas' && perseveraciones > 0
          ? [
              {
                valor: perseveraciones + diferidas,
                porque: 'Sumaste también las perseveraciones inmediatas.',
              },
            ]
          : [],
  }
}

function decisionDelTiempo(segundos: number): Decision {
  const reloj = escribirReloj(segundos)
  return {
    tipo: 'numero',
    regla: 'cartas.tiempo',
    pregunta: `El cronómetro marca ${reloj}. ¿Cuántos segundos son, para la tabla A?`,
    correcto: segundos,
    porque: `${Math.floor(segundos / 60)} × 60 + ${segundos % 60} = ${segundos}.`,
    trampas: [
      {
        valor: Number(reloj.replace(':', '')),
        porque: 'Uniste minutos y segundos. Un minuto son 60 segundos, no 100.',
      },
    ],
  }
}

const CONSIGNA: Decision = {
  tipo: 'opcion',
  regla: 'cartas.consigna',
  pregunta: 'La lámina 2 y las cartas están frente a la persona. ¿Cómo empiezas?',
  opciones: [
    {
      texto:
        '«Coloque cada carta donde corresponda por color, por forma o por número. Le iré diciendo si acierta.»',
      porque: 'Nombra los tres criterios, que la persona debe descubrir, y ofrece confirmar aciertos.',
    },
    {
      texto:
        '«Tome cada carta, empezando por la de arriba, y colóquela frente a alguna de éstas, según como crea que se relacionan. Los criterios irán cambiando. Si es correcta no diré nada; si es incorrecta, le diré “incorrecto”.»',
      correcta: true,
      porque: 'Es el contenido de la consigna. Al aplicar, se dice completa y literal.',
    },
    {
      texto: '«Agrupe las cartas que se parezcan. Si se equivoca, puede cambiarlas de sitio.»',
      porque: 'Las cartas colocadas no se mueven, y falta avisar de que los criterios cambiarán.',
    },
  ],
}

/** La aplicación completa, carta por carta. */
export function guionDeCartas(caso: CasoDeCartas, elegidas: Elegidas): Paso<EscenaDeCartas>[] {
  const { persona, jugadas, incidentes, segundos, suspendida } = caso
  const pasos: Paso<EscenaDeCartas>[] = []
  let escena: EscenaDeCartas = { puestas: 0, segundo: 0, pie: PIE_EN_BLANCO }
  const paso = (
    nuevo: Omit<Paso<EscenaDeCartas>, 'escena' | 'decisiones' | 'empieza'> & {
      decisiones?: readonly Decision[]
      empieza?: Paso<EscenaDeCartas>['empieza']
    },
  ) => pasos.push({ decisiones: [], empieza: 'evaluador', ...nuevo, escena })
  const llenar = (pie: Partial<PieDeCartas>) => {
    escena = { ...escena, pie: { ...escena.pie, ...pie } }
  }

  paso({
    donde: 'Antes de empezar',
    titulo: 'La consigna',
    dice: { clase: 'literal', cita: 'cartas.consigna' },
    hace: 'Escucha, mira las cuatro cartas de base y toma la primera del grupo.',
    anota: 'Encierra la C de la primera fila y pone en marcha el cronómetro.',
    razones: [
      {
        texto: 'Se avisa de que los criterios cambiarán, sin decir cuáles son ni cuándo.',
        regla: 'cartas.consigna',
      },
      { texto: 'La prueba se suspende a los diez minutos.', regla: 'cartas.limite' },
    ],
    clave: true,
    decisiones: [CONSIGNA],
  })

  let cambios = 0
  for (const jugada of jugadas) {
    const { numero, carta, monton, acierto, clases, trasElCambio, subrayadas, tachadas } = jugada
    escena = { ...escena, puestas: numero, segundo: jugada.segundo }
    const elegida = acierto === null ? (elegidas[numero] ?? clases[0]?.clase ?? 'error') : null
    const cambia = acierto === ACIERTOS_POR_SERIE
    const serie = jugadas.filter((una) => una.abreSerie && una.numero <= numero).length
    const siguiente = SECUENCIA[serie]
    if (cambia) cambios += 1
    paso({
      empieza: 'persona',
      donde: `Carta ${numero}`,
      titulo: elegida
        ? clases.length > 1
          ? 'Un error que cumple dos clases'
          : NOMBRE_DE_CLASE[elegida]
        : cambia
          ? 'Décimo acierto: cambia el criterio'
          : `Acierto ${acierto}`,
      dice: elegida ? { clase: 'literal', cita: 'cartas.incorrecto' } : { clase: 'silencio' },
      hace: `Coloca ${nombrarCarta(carta)} bajo ${nombrarBase(monton)}.`,
      anota: escribirAnotacion(jugada, elegida),
      razones: elegida ? razonesDeError(jugada, elegida) : razonesDeAcierto(jugada),
      clave:
        cambia ||
        clases.length > 1 ||
        trasElCambio ||
        clases.some(({ clase }) => clase !== 'error') ||
        tachadas.includes('O') ||
        // La primera vez que hay algo que subrayar o dos letras que tachar.
        [subrayadas, tachadas].some(
          (_, i) =>
            jugada.letras.length > 1 &&
            jugadas.find((una) => una.letras.length > 1 && (una.acierto === null) === (i === 1)) ===
              jugada,
        ),
      decisiones: [
        { tipo: 'marcas', ensayo: numero },
        // Solo la primera vez: después ya se sabe.
        ...(jugadas.find((una) => una.tachadas.length > 1) === jugada ? [DOS_TACHADAS] : []),
        ...(elegida ? [decisionDeClase(jugada)] : []),
        ...(cambia && cambios === 1 && siguiente ? [decisionDelCambio(jugada, siguiente)] : []),
      ],
    })
    for (const incidente of incidentes.filter(({ tras }) => tras === numero)) {
      paso({
        empieza: 'persona',
        donde: `Tras la carta ${numero}`,
        titulo: incidente.titulo,
        dice: incidente.dice,
        hace: incidente.hace,
        anota: 'Nada en la hoja de registro.',
        razones: incidente.razones,
        clave: true,
        decisiones: [incidente.decision],
      })
    }
  }

  const conteo = contarCartas(jugadas, elegidas)
  const quedan = 64 - jugadas.length
  escena = { ...escena, segundo: segundos }
  llenar({ tiempo: segundos })
  if (suspendida) {
    paso({
      donde: 'Diez minutos',
      titulo: 'Se cumplen los diez minutos',
      dice: { clase: 'propio', texto: 'Hasta aquí esta tarea. Gracias.' },
      hace: `Se queda con la carta ${jugadas.length + 1} en la mano. Quedan ${quedan} sin colocar.`,
      anota: `${segundos} segundos. Las filas que faltan quedan en blanco.`,
      razones: [
        { texto: 'La prueba se suspende después de diez minutos.', regla: 'cartas.limite' },
        {
          texto: 'La carta que tenía en la mano no se cuenta.',
          silencio: 'cartas.ultima',
        },
      ],
      clave: true,
      decisiones: [
        {
          tipo: 'opcion',
          regla: 'cartas.limite',
          pregunta: `Se cumplen los diez minutos y quedan ${quedan} cartas. ¿Qué haces?`,
          opciones: [
            {
              texto: 'Suspender y calificar lo que hay',
              correcta: true,
              porque: 'El manual manda suspender después de 10 minutos.',
            },
            {
              texto: 'Dejar que termine: faltan pocas',
              porque: 'Las cartas de más cambiarían el conteo y el tiempo.',
            },
            {
              texto: 'Suspender y no calificar la prueba',
              porque: 'Suspender por tiempo no la anula: se califica lo realizado.',
            },
          ],
        },
      ],
    })
  } else {
    paso({
      empieza: 'persona',
      donde: 'Última carta',
      titulo: 'Coloca la última carta',
      dice: { clase: 'silencio' },
      hace: 'Coloca la carta 64 y mira al evaluador.',
      anota: `${escribirReloj(segundos)}, que son ${segundos} segundos.`,
      razones: [
        {
          texto: 'Se anotan minutos y segundos. La tabla A está en segundos.',
          regla: 'cartas.tiempo',
        },
      ],
      clave: false,
      decisiones: [decisionDelTiempo(segundos)],
    })
  }

  const { aciertos, errores, perseveraciones, diferidas, mantenimiento } = conteo
  llenar({ aciertos, errores, perseveraciones, diferidas, mantenimiento })
  paso({
    donde: 'Calificación',
    titulo: 'El conteo final',
    dice: null,
    hace: null,
    anota: `${contar(aciertos, 'acierto', 'aciertos')}, ${contar(errores, 'error', 'errores')}, ${contar(perseveraciones, 'perseveración', 'perseveraciones')}, ${contar(diferidas, 'perseveración diferida', 'perseveraciones diferidas')} y ${contar(mantenimiento, 'error', 'errores')} de mantenimiento.`,
    razones: [
      {
        texto: `Se cuenta cada clase por separado. Entre todas suman ${jugadas.length}, las cartas colocadas.`,
        regla: 'cartas.conteo',
      },
    ],
    clave: true,
    decisiones: (['aciertos', 'perseveraciones', 'diferidas', 'mantenimiento'] as const).map(
      (casilla) => decisionDeConteo(casilla, conteo),
    ),
  })

  const grupo = grupoDe(persona)
  const pie = { ...conteo, tiempo: segundos }
  paso({
    donde: 'Hoja de resumen',
    titulo: 'Del natural al código',
    dice: null,
    hace: null,
    anota: VARIABLES_DE_CARTAS.map(({ variable, rotulo, casilla }) => {
      const codigo = codigoDe(grupo, variable, pie[casilla])
      return codigo === null
        ? `${rotulo} ${pie[casilla]}: se suma sin codificar.`
        : `${rotulo} ${pie[casilla]} → código ${codigo}.`
    }).join(' '),
    razones: [
      {
        texto: `Los códigos salen de la tabla A del grupo de ${nombrarGrupo(persona)}.`,
        regla: 'cartas.conteo',
      },
      ...loQueCambiaLaEleccion(caso, elegidas),
    ],
    clave: true,
  })
  return pasos
}

/** Si elegir la otra clase cambia algún código, conviene saberlo. */
function loQueCambiaLaEleccion(caso: CasoDeCartas, elegidas: Elegidas): Razon[] {
  const grupo = grupoDe(caso.persona)
  const codigos = (unas: Elegidas) => {
    const pie = pieDe(caso, unas)
    return VARIABLES_DE_CARTAS.map(({ variable, casilla }) => codigoDe(grupo, variable, pie[casilla]!))
  }
  const ahora = codigos(elegidas)
  return caso.jugadas.flatMap(({ numero, clases }): Razon[] => {
    const elegida = elegidas[numero]
    const otra = clases.find(({ clase }) => clase !== elegida)?.clase
    if (clases.length < 2 || !otra || !elegida) return []
    const entonces = codigos({ ...elegidas, [numero]: otra })
    const cambian = VARIABLES_DE_CARTAS.flatMap(({ rotulo }, i) =>
      ahora[i] === entonces[i] ? [] : [`${rotulo} pasaría del código ${ahora[i]} al ${entonces[i]}`],
    )
    return [
      {
        texto:
          cambian.length > 0
            ? `Si en la carta ${numero} eliges «${NOMBRE_DE_CLASE[otra]}», ${enumerar(cambian)}.`
            : `En la carta ${numero}, elegir «${NOMBRE_DE_CLASE[otra]}» no cambiaría ningún código.`,
        silencio: 'cartas.cual-elegir',
      },
    ]
  })
}
