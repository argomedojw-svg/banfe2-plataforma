import type { NumeroDeLaberinto } from '../../contenido/laminas/laberintos'
import { calificarLaberintos, redondear, type FilaDeLaberinto, type Variable } from '../../motor'
import { escribirReloj } from '../../ui/textos'
import { codigoDe, grupoDe, nombrarGrupo } from '../codigos'
import type { Decision, Dicho, Opcion, Paso, Razon } from '../tipos'
import {
  cuentaElCallejon,
  filaDe,
  limiteDe,
  type CasoDeLaberintos,
  type Momento,
  type Recorrido,
} from './casos'
import { parteRecorrida } from './geometria'

export type Columna = 'toca' | 'atraviesa' | 'sinSalida'

export const COLUMNAS: readonly Columna[] = ['toca', 'atraviesa', 'sinSalida']

export const NOMBRE_DE_COLUMNA: Record<Columna, string> = {
  toca: 'Toca',
  atraviesa: 'Atraviesa',
  sinSalida: 'Sin salida',
}

/** Una fila a medio llenar: `null` es una casilla en blanco. */
export interface FilaEnPapel {
  toca: number | null
  atraviesa: number | null
  sinSalida: number | null
  tiempo: number | 'suspendido' | null
}

export interface HojaDeLaberintos {
  filas: Readonly<Record<NumeroDeLaberinto, FilaEnPapel>>
  totales: { atraviesa: number | null; sinSalida: number | null; tiempo: number | null }
}

export interface EscenaDeLaberintos {
  /** `null` al calificar: ya terminó los cinco. */
  laberinto: NumeroDeLaberinto | null
  /** Hasta dónde llega el lápiz. */
  avance: number
  segundo: number
  hoja: HojaDeLaberintos
}

const EN_BLANCO: FilaEnPapel = { toca: null, atraviesa: null, sinSalida: null, tiempo: null }

export const HOJA_EN_BLANCO: HojaDeLaberintos = {
  filas: { 1: EN_BLANCO, 2: EN_BLANCO, 3: EN_BLANCO, 4: EN_BLANCO, 5: EN_BLANCO },
  totales: { atraviesa: null, sinSalida: null, tiempo: null },
}

export const VARIABLES_DE_LABERINTOS = [
  { variable: 'laberintos_atravesar', rotulo: 'Atravesar', total: 'atraviesa' },
  { variable: 'laberintos_sin_salida', rotulo: 'Sin salida', total: 'sinSalida' },
  { variable: 'laberintos_tiempo', rotulo: 'Tiempo promedio', total: 'tiempo' },
] as const satisfies readonly {
  variable: Variable
  rotulo: string
  total: keyof HojaDeLaberintos['totales']
}[]

const CALLA: Dicho = { clase: 'silencio' }
function porcentaje(recorrido: Recorrido, momento: Momento): string {
  const parte = momento.callejon ? parteRecorrida(recorrido.puntos, momento.callejon) : 0
  return `${Math.round(parte * 100)} %`
}

/** Las cuatro respuestas a «¿qué anotas?», con el porqué de cada una. */
function opcionesDeAnotar(
  correcta: Columna | 'nada',
  porque: Record<Columna | 'nada', string>,
): Opcion[] {
  const textos = { nada: 'Nada', toca: '1 en Toca', atraviesa: '1 en Atraviesa', sinSalida: '1 en Sin salida' }
  return (['nada', 'toca', 'atraviesa', 'sinSalida'] as const).map((clave) => ({
    texto: textos[clave],
    porque: porque[clave],
    ...(clave === correcta && { correcta: true as const }),
  }))
}

const PREGUNTA_QUE_ANOTAS = '¿Qué anotas?'

type PasoDeMomento = Pick<
  Paso<EscenaDeLaberintos>,
  'titulo' | 'dice' | 'anota' | 'razones'
> & { decision: Decision; suma: Columna | null }

function resolverMomento(caso: CasoDeLaberintos, recorrido: Recorrido, momento: Momento): PasoDeMomento {
  switch (momento.clase) {
    case 'atraviesa': {
      const texto = 'La línea pasó al otro lado de una pared. Se cuenta cada vez que ocurre.'
      return {
        titulo: 'Atraviesa una pared',
        dice: CALLA,
        anota: '1 en Atraviesa.',
        razones: [{ texto, regla: 'laberintos.atraviesa' }],
        suma: 'atraviesa',
        decision: {
          tipo: 'opcion',
          regla: 'laberintos.atraviesa',
          pregunta: PREGUNTA_QUE_ANOTAS,
          opciones: opcionesDeAnotar('atraviesa', {
            nada: 'La línea cruzó una pared, y eso se cuenta aunque siga por buen camino.',
            toca: 'Tocar es rozar la pared. Aquí la línea pasó al otro lado.',
            atraviesa: texto,
            sinSalida: 'No recorrió un pasillo cerrado: pasó por encima de una pared.',
          }),
        },
      }
    }
    case 'toca': {
      const texto =
        'El trazo roza la pared sin cruzarla. Va en su columna del protocolo, pero no se califica.'
      return {
        titulo: 'Toca una pared',
        dice: CALLA,
        anota: '1 en Toca.',
        razones: [{ texto, regla: 'laberintos.toca' }],
        suma: 'toca',
        decision: {
          tipo: 'opcion',
          regla: 'laberintos.toca',
          pregunta: PREGUNTA_QUE_ANOTAS,
          opciones: opcionesDeAnotar('toca', {
            nada: 'El protocolo tiene una columna para esto, aunque no pase a la hoja de resumen.',
            toca: texto,
            atraviesa: 'La línea llega a la pared, pero no pasa al otro lado.',
            sinSalida: 'Va por el camino correcto: solo se acercó demasiado.',
          }),
        },
      }
    }
    case 'callejon': {
      const parte = porcentaje(recorrido, momento)
      const cuenta = momento.callejon !== undefined && cuentaElCallejon(recorrido, momento.callejon)
      const texto = cuenta
        ? `Recorrió el ${parte} del camino sin salida: pasa de la mitad. No hace falta que llegue a la pared.`
        : `Recorrió el ${parte} del camino sin salida: no llega a la mitad, así que no cuenta.`
      return {
        titulo: cuenta ? 'Camino sin salida: cuenta' : 'Camino sin salida: no cuenta',
        dice: CALLA,
        anota: cuenta ? '1 en Sin salida.' : 'Nada.',
        razones: [
          { texto, regla: 'laberintos.mitad' },
          {
            texto: 'El porcentaje lo mide la aplicación por el centro del pasillo.',
            silencio: 'laberintos.medir',
          },
        ],
        suma: cuenta ? 'sinSalida' : null,
        decision: {
          tipo: 'opcion',
          regla: 'laberintos.mitad',
          pregunta: PREGUNTA_QUE_ANOTAS,
          opciones: opcionesDeAnotar(cuenta ? 'sinSalida' : 'nada', {
            nada: texto,
            toca: 'La línea no rozó ninguna pared. Lo que hay que mirar es cuánto recorrió.',
            atraviesa: 'La línea no cruzó ninguna pared. Lo que hay que mirar es cuánto recorrió.',
            sinSalida: texto,
          }),
        },
      }
    }
    case 'levanta':
      return {
        titulo: 'Levanta el lápiz',
        dice: CALLA,
        anota: 'Nada en la tabla.',
        razones: [
          {
            texto:
              'La consigna pide que «trate» de no levantarlo, pero el manual no dice qué hacer si ocurre y el protocolo no tiene casilla.',
            silencio: 'laberintos.levanta',
          },
        ],
        suma: null,
        decision: {
          tipo: 'opcion',
          regla: 'laberintos.consigna',
          pregunta: '¿Qué haces?',
          opciones: [
            {
              texto: 'Contarlo como error',
              porque: 'El protocolo solo cuenta Toca, Atraviesa y Sin salida.',
            },
            {
              texto: 'Suspender el laberinto',
              porque: 'El único motivo de suspensión que da el manual es el tiempo.',
            },
            {
              texto: 'El manual no lo indica',
              correcta: true,
              porque:
                'Pide que trate de no levantarlo, pero no dice qué hacer si ocurre. No se cuenta y se deja seguir.',
            },
          ],
        },
      }
    case 'borra':
      return {
        titulo: 'Quiere borrar',
        dice: { clase: 'literal', cita: 'laberintos.borrar' },
        anota: 'Nada nuevo: el cruce ya está anotado.',
        razones: [
          {
            texto: 'Es una condición de la consigna. Se recuerda con sus mismas palabras.',
            regla: 'laberintos.borrar',
          },
        ],
        suma: null,
        decision: {
          tipo: 'opcion',
          regla: 'laberintos.borrar',
          pregunta: '¿Qué respondes?',
          opciones: [
            {
              texto: 'Que borre esa raya y siga',
              porque: 'La consigna lo prohíbe en todo momento, y el trazo es el registro del error.',
            },
            {
              texto: '«No puede borrar en ningún momento.»',
              correcta: true,
              porque: 'Son las palabras de la consigna, y no le dan ninguna pista.',
            },
            {
              texto: 'Darle una hoja nueva para que empiece otra vez',
              porque: 'El manual no prevé repetir un laberinto, y el cronómetro sigue corriendo.',
            },
          ],
        },
      }
    case 'cuatro-minutos': {
      const { nombre, edad } = caso.persona
      const texto = `Con ${edad} años el límite es de cinco minutos. Los cuatro valen desde los 8.`
      return {
        titulo: 'El reloj marca 4:00',
        dice: CALLA,
        anota: 'Nada todavía.',
        razones: [{ texto, regla: 'laberintos.limite' }],
        suma: null,
        decision: {
          tipo: 'opcion',
          regla: 'laberintos.limite',
          pregunta: `Van 4:00 y ${nombre} no ha terminado. ¿Qué haces?`,
          opciones: [
            { texto: 'Suspender el laberinto', porque: texto },
            { texto: 'Dejar que siga', correcta: true, porque: texto },
            {
              texto: 'Señalarle por dónde va la salida',
              porque: 'El manual no prevé ayudas: el laberinto dejaría de medir su planeación.',
            },
          ],
        },
      }
    }
  }
}

function decisionDeConsigna(): Decision {
  return {
    tipo: 'opcion',
    regla: 'laberintos.consigna',
    pregunta: 'El primer laberinto está sobre la mesa. ¿Qué dices?',
    opciones: [
      {
        texto:
          '«Resuelva estos laberintos con calma, desde el asterisco hasta la S. Procure no salirse del camino.»',
        porque:
          'Pide calma cuando la consigna pide rapidez, y no dice que no se puede borrar ni que evite tocar las paredes.',
      },
      {
        texto:
          '«Lo que tiene que hacer es resolver los laberintos lo más rápido posible, empezando en el asterisco y finalizando en la S, sin tocar ni atravesar las paredes; trate de no levantar el lápiz. No puede borrar en ningún momento. ¿Listo? Comience.»',
        correcta: true,
        porque: 'Es la consigna del manual. Se dice señalando el asterisco y la «S».',
      },
      {
        texto:
          '«Lo más rápido que pueda, del asterisco a la S. Mire primero todo el dibujo: siempre hay un camino por fuera.»',
        porque: 'Le enseña una estrategia. Planear es justo lo que se quiere medir.',
      },
    ],
  }
}

function decisionDelCronometro(): Decision {
  return {
    tipo: 'opcion',
    regla: 'laberintos.cronometro',
    pregunta: '¿Cuándo pones en marcha el cronómetro?',
    opciones: [
      {
        texto: 'Cuando el lápiz toca el papel',
        porque: 'Perderías los segundos que dedicó a mirar, que también cuentan.',
      },
      {
        texto: 'Al decir «Comience»',
        correcta: true,
        porque: 'El tiempo corre desde que se da la indicación de comenzar.',
      },
      {
        texto: 'Cuando termina de mirar el laberinto',
        porque: 'Mirar antes de trazar es parte del tiempo de ejecución.',
      },
    ],
  }
}

function decisionDeContinuar(laberinto: NumeroDeLaberinto): Decision {
  const sinFrase = laberinto > 3
  return {
    tipo: 'opcion',
    regla: 'laberintos.siguiente',
    pregunta: sinFrase
      ? `Pasas al laberinto ${laberinto}. ¿Qué frase da el manual?`
      : `Pasas al laberinto ${laberinto}. ¿Qué dices, mientras señalas el inicio y la salida?`,
    opciones: [
      {
        texto: '«Ahora, continúe con el siguiente laberinto, comience.»',
        ...(!sinFrase && { correcta: true as const }),
        porque: sinFrase
          ? 'Esa frase aparece solo para los laberintos 2 y 3. Repetirla es razonable, pero no lo dice el manual.'
          : 'Es la frase del manual para los laberintos 2 y 3.',
      },
      {
        texto: '«¡Muy bien! Lo está haciendo excelente. Vamos con otro.»',
        porque: 'Añade un elogio que el manual no incluye y que puede cambiar su esfuerzo.',
      },
      {
        texto: 'El manual no lo indica',
        ...(sinFrase && { correcta: true as const }),
        porque: sinFrase
          ? 'La frase de continuación nombra solo el 2 y el 3. Aquí se repite la misma, y se avisa.'
          : 'Sí lo indica: hay una frase para pasar al 2 y al 3.',
      },
    ],
  }
}

function sumarColumna(
  columna: 'atraviesa' | 'sinSalida',
  filas: readonly FilaDeLaberinto[],
  donde: string,
): Decision {
  const resueltas = filas.filter(({ segundos }) => segundos !== null)
  const sumar = (unas: readonly FilaDeLaberinto[]) =>
    unas.reduce((suma, fila) => suma + fila[columna], 0)
  const [correcto, conTodas] = [sumar(resueltas), sumar(filas)]
  const trampas = conTodas === correcto
    ? []
    : [
        {
          valor: conTodas,
          porque: 'Sumaste también los errores del laberinto suspendido, que queda fuera.',
        },
      ]
  return {
    tipo: 'numero',
    regla: trampas.length > 0 ? 'laberintos.resueltos' : 'laberintos.suma',
    pregunta: `¿Cuál es el total de ${donde}?`,
    correcto,
    porque: `${resueltas.map((fila) => fila[columna]).join(' + ')} = ${correcto}.`,
    trampas,
  }
}

function decisionDelPromedio(filas: readonly FilaDeLaberinto[], limite: number): Decision {
  const tiempos = filas.flatMap(({ segundos }) => (segundos === null ? [] : [segundos]))
  const suma = tiempos.reduce((total, uno) => total + uno, 0)
  const correcto = suma / tiempos.length
  const suspendidos = filas.length - tiempos.length
  return {
    tipo: 'numero',
    regla: 'laberintos.promedio',
    pregunta: '¿Cuál es el tiempo promedio, en segundos y con sus decimales?',
    correcto,
    porque: `(${tiempos.join(' + ')}) ÷ ${tiempos.length} = ${escribirNumero(correcto)}.`,
    trampas: [
      { valor: suma, porque: 'Esa es la suma. Los errores se suman; el tiempo se promedia.' },
      ...(suspendidos > 0
        ? [
            {
              valor: suma / filas.length,
              porque: `Dividiste entre ${filas.length}. Solo se resolvieron ${tiempos.length}.`,
            },
            {
              valor: (suma + limite * suspendidos) / filas.length,
              porque: `Contaste el laberinto suspendido como si hubiera tardado ${limite} segundos.`,
            },
          ]
        : []),
    ],
  }
}

/** Con punto decimal, como el manual. */
export function escribirNumero(valor: number): string {
  return String(Math.round(valor * 100) / 100)
}

function decisionDelRedondeo(promedio: number): Decision {
  const redondo = redondear(promedio, null)
  const [abajo, arriba] = [Math.floor(promedio), Math.ceil(promedio)]
  const porque =
    redondo === null
      ? 'El manual habla de menos de 0.5 y de más de 0.5. Del 0.5 exacto no dice nada.'
      : redondo === arriba
        ? 'El decimal pasa de 0.5: se anota la puntuación superior.'
        : 'El decimal no llega a 0.5: se anota la puntuación inferior.'
  return {
    tipo: 'opcion',
    regla: 'laberintos.redondeo',
    pregunta: `El promedio es ${escribirNumero(promedio)}. ¿Qué anotas en la hoja de resumen?`,
    opciones: [
      { texto: `${abajo}`, porque, ...(redondo === abajo && { correcta: true as const }) },
      { texto: `${arriba}`, porque, ...(redondo === arriba && { correcta: true as const }) },
      {
        texto: 'El manual no lo indica',
        porque,
        ...(redondo === null && { correcta: true as const }),
      },
    ],
  }
}

const escritos = new WeakMap<CasoDeLaberintos, Paso<EscenaDeLaberintos>[]>()

/**
 * La aplicación completa, paso a paso. Medir los caminos sin salida lleva una décima de segundo
 * y un caso no cambia: se escribe una vez.
 */
export function guionDeLaberintos(caso: CasoDeLaberintos): Paso<EscenaDeLaberintos>[] {
  const guion = escritos.get(caso) ?? escribirGuion(caso)
  escritos.set(caso, guion)
  return guion
}

function escribirGuion(caso: CasoDeLaberintos): Paso<EscenaDeLaberintos>[] {
  const { persona, recorridos } = caso
  const { nombre } = persona
  const limite = limiteDe(caso)
  const pasos: Paso<EscenaDeLaberintos>[] = []
  let escena: EscenaDeLaberintos = { laberinto: 1, avance: 0, segundo: 0, hoja: HOJA_EN_BLANCO }

  const anotar = (laberinto: NumeroDeLaberinto, cambio: Partial<FilaEnPapel>) => {
    const { filas, totales } = escena.hoja
    escena = {
      ...escena,
      hoja: { filas: { ...filas, [laberinto]: { ...filas[laberinto], ...cambio } }, totales },
    }
  }
  const totalizar = (totales: Partial<HojaDeLaberintos['totales']>) => {
    const { hoja } = escena
    escena = { ...escena, hoja: { ...hoja, totales: { ...hoja.totales, ...totales } } }
  }
  const paso = ({
    decision,
    empieza = 'evaluador',
    ...nuevo
  }: Omit<Paso<EscenaDeLaberintos>, 'escena' | 'decisiones' | 'empieza'> & {
    decision?: Decision
    empieza?: Paso<EscenaDeLaberintos>['empieza']
  }) => pasos.push({ ...nuevo, empieza, escena, decisiones: decision ? [decision] : [] })

  paso({
    donde: 'Antes de empezar',
    titulo: 'La consigna',
    dice: { clase: 'literal', cita: 'laberintos.consigna' },
    hace: 'Mira el laberinto y asiente.',
    anota: null,
    razones: [
      {
        texto: 'Se dice completa y con esas palabras, señalando el asterisco y la «S».',
        regla: 'laberintos.consigna',
      },
    ],
    clave: true,
    decision: decisionDeConsigna(),
  })
  paso({
    donde: 'Laberinto 1',
    titulo: 'Empieza a correr el tiempo',
    dice: CALLA,
    hace: 'Mira el dibujo un momento y apoya el lápiz en el asterisco.',
    anota: 'Pone en marcha el cronómetro al decir «Comience».',
    razones: [
      {
        texto: 'El tiempo corre desde la indicación, no desde el primer trazo.',
        regla: 'laberintos.cronometro',
      },
      {
        texto: `Tiene ${persona.edad} años: cada laberinto se suspende a los ${limite / 60} minutos.`,
        regla: 'laberintos.limite',
      },
    ],
    clave: false,
    decision: decisionDelCronometro(),
  })

  for (const recorrido of recorridos) {
    const { laberinto, momentos, segundos } = recorrido
    const donde = `Laberinto ${laberinto}`
    if (laberinto > 1) {
      escena = { ...escena, laberinto, avance: 0, segundo: 0 }
      const sinFrase = laberinto > 3
      paso({
        donde,
        titulo: 'Pasa al siguiente',
        dice: { clase: 'literal', cita: 'laberintos.siguiente' },
        hace: 'Toma el lápiz y empieza en el asterisco.',
        anota: 'Vuelve a poner el cronómetro en cero y lo pone en marcha.',
        razones: [
          sinFrase
            ? {
                texto: `El manual da esta frase para los laberintos 2 y 3. Para el ${laberinto} no da ninguna: se repite la misma.`,
                silencio: 'laberintos.frase-4-5',
              }
            : {
                texto: 'Se señalan el inicio y la salida, y se dice la frase de continuación.',
                regla: 'laberintos.siguiente',
              },
        ],
        clave: false,
        // Una vez con frase y otra sin ella: repetirlo en cada laberinto no enseña más.
        ...(laberinto % 2 === 0 && { decision: decisionDeContinuar(laberinto) }),
      })
    }

    const lleva = { toca: 0, atraviesa: 0, sinSalida: 0 }
    for (const momento of momentos) {
      const { suma, ...resto } = resolverMomento(caso, recorrido, momento)
      if (suma) {
        lleva[suma] += 1
        anotar(laberinto, { [suma]: lleva[suma] })
      }
      escena = { ...escena, avance: momento.avance, segundo: momento.segundo }
      paso({
        donde,
        hace: momento.hace,
        clave: true,
        empieza: 'persona',
        ...resto,
      })
    }

    const { toca, atraviesa, sinSalida } = filaDe(recorrido)
    escena = { ...escena, avance: recorrido.largo, segundo: segundos ?? limite }
    anotar(laberinto, { toca, atraviesa, sinSalida, tiempo: segundos ?? 'suspendido' })
    if (segundos === null) {
      const texto = `Con ${persona.edad} años, el laberinto se suspende a los cuatro minutos.`
      paso({
        donde,
        titulo: 'Se cumple el tiempo límite',
        dice: { clase: 'propio', texto: 'Dejemos este aquí. Vamos con el siguiente.' },
        hace: 'Levanta el lápiz sin haber llegado a la «S».',
        anota: 'Suspendido. No escribe ningún tiempo.',
        razones: [
          { texto, regla: 'laberintos.limite' },
          {
            texto: 'El manual manda suspender, pero no da palabras para hacerlo.',
            nota: true,
          },
        ],
        clave: true,
        decision: {
          tipo: 'opcion',
          regla: 'laberintos.limite',
          pregunta: `Van ${escribirReloj(limite)} y ${nombre} sigue lejos de la «S». ¿Qué haces?`,
          opciones: [
            { texto: 'Suspender el laberinto', correcta: true, porque: texto },
            {
              texto: 'Dejar que termine y anotar el tiempo real',
              porque: 'El manual manda suspender al llegar al límite, aunque falte poco.',
            },
            {
              texto: 'Terminar toda la prueba',
              porque: 'Se suspende ese laberinto. El siguiente sí se aplica.',
            },
          ],
        },
      })
      continue
    }
    const conMinutos = segundos >= 60
    paso({
      donde,
      titulo: 'Llega a la «S»',
      dice: CALLA,
      hace: 'Llega a la salida y suelta el lápiz.',
      anota: `${segundos} en Tiempo, y 0 en las casillas que quedaron vacías.`,
      razones: [
        conMinutos
          ? {
              texto: `El cronómetro marca ${escribirReloj(segundos)}: son ${segundos} segundos.`,
              regla: 'laberintos.segundos',
            }
          : {
              texto: 'Detiene el cronómetro cuando la línea llega a la «S».',
              regla: 'laberintos.segundos',
            },
      ],
      clave: false,
      empieza: 'persona',
      ...(conMinutos && {
        decision: {
          tipo: 'numero' as const,
          regla: 'laberintos.segundos' as const,
          pregunta: `El cronómetro marca ${escribirReloj(segundos)}. ¿Qué escribes en Tiempo?`,
          correcto: segundos,
          porque: `${Math.floor(segundos / 60)} × 60 + ${segundos % 60} = ${segundos} segundos.`,
          trampas: [
            {
              valor: Number(escribirReloj(segundos).replace(':', '')),
              porque: 'Uniste minutos y segundos. Un minuto son 60 segundos, no 100.',
            },
          ],
        },
      }),
    })
  }

  const filas = recorridos.map((recorrido) => filaDe(recorrido))
  const suspendidos = recorridos.filter(({ segundos }) => segundos === null)
  const total = calificarLaberintos(filas)
  if (!total) return pasos

  escena = { ...escena, laberinto: null }
  totalizar({ atraviesa: total.atravesar })
  const fuera: Razon[] = suspendidos.map(({ laberinto }) => ({
    texto: `El laberinto ${laberinto} no se resolvió: sus errores tampoco cuentan.`,
    regla: 'laberintos.resueltos',
  }))
  paso({
    donde: 'Calificación',
    titulo: 'Total de Atraviesa',
    dice: null,
    hace: null,
    anota: `${total.atravesar} en el total de Atraviesa.`,
    razones: [{ texto: 'Cada tipo de error se suma.', regla: 'laberintos.suma' }, ...fuera],
    clave: true,
    decision: sumarColumna('atraviesa', filas, 'Atraviesa'),
  })
  totalizar({ sinSalida: total.sinSalida })
  paso({
    donde: 'Calificación',
    titulo: 'Total de Sin salida',
    dice: null,
    hace: null,
    anota: `${total.sinSalida} en el total de Sin salida.`,
    razones: [{ texto: 'Cada tipo de error se suma.', regla: 'laberintos.suma' }, ...fuera],
    clave: suspendidos.length > 0,
    decision: sumarColumna('sinSalida', filas, 'Sin salida'),
  })
  totalizar({ tiempo: total.tiempo })
  const promedio = decisionDelPromedio(filas, limite)
  paso({
    donde: 'Calificación',
    titulo: 'Tiempo promedio',
    dice: null,
    hace: null,
    anota: `${escribirNumero(total.tiempo)} segundos de promedio.`,
    razones: [
      {
        texto: promedio.tipo === 'numero' ? promedio.porque : '',
        regla: 'laberintos.promedio',
      },
    ],
    clave: true,
    decision: promedio,
  })

  const redondo = redondear(total.tiempo, null)
  const redondeo = decisionDelRedondeo(total.tiempo)
  if (redondo !== null) totalizar({ tiempo: redondo })
  const grupo = grupoDe(persona)
  const codigo = (variable: Variable, valor: number) =>
    codigoDe(grupo, variable, valor) ?? 'sin código'
  const abajo = Math.floor(total.tiempo)
  paso({
    donde: 'Hoja de resumen',
    titulo: 'Redondeo y códigos',
    dice: null,
    hace: null,
    anota: [
      `Atravesar ${total.atravesar} → código ${codigo('laberintos_atravesar', total.atravesar)}.`,
      `Sin salida ${total.sinSalida} → código ${codigo('laberintos_sin_salida', total.sinSalida)}.`,
      redondo === null
        ? `Tiempo ${escribirNumero(total.tiempo)}: con ${abajo}, código ${codigo('laberintos_tiempo', abajo)}; con ${abajo + 1}, código ${codigo('laberintos_tiempo', abajo + 1)}. Tú decides y lo dejas escrito.`
        : `Tiempo ${redondo} → código ${codigo('laberintos_tiempo', redondo)}.`,
    ].join(' '),
    razones: [
      redondo === null
        ? {
            texto: 'El manual redondea por debajo y por encima de 0.5. Con 0.5 exacto no dice nada.',
            silencio: 'laberintos.medio',
          }
        : {
            texto: redondeo.tipo === 'opcion' ? redondeo.opciones[0]!.porque : '',
            regla: 'laberintos.redondeo',
          },
      {
        texto: `Los códigos salen de la tabla A del grupo de ${nombrarGrupo(persona)}.`,
        regla: 'laberintos.suma',
      },
    ],
    clave: true,
    decision: redondeo,
  })
  return pasos
}
