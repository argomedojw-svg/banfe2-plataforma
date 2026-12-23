import { ENSAYOS_DE_METAMEMORIA, PALABRAS_DE_METAMEMORIA } from '../../motor'
import { contar, enumerar } from '../../ui/textos'
import { contarTotales, pasarAlResumen } from '../cierre'
import { puntuacionesDe, type FilaDeResumen } from '../codigos'
import { anotarEnsayo } from '../ensayos'
import {
  abrirGuion,
  CALLA,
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
import type { Decision, Paso, Razon } from '../tipos'
import { SILENCIO, type MesaDeVoz } from '../voz'
import { leerEnsayos, type CasoDeMetamemoria, type EnsayoCalificado } from './casos'
import { HOJA_DE_METAMEMORIA, totalesDeMetamemoria, type HojaDeMetamemoria } from './hoja'

export const RESUMEN_DE_METAMEMORIA: readonly FilaDeResumen[] = [
  { variable: 'metamemoria_neg', rotulo: 'Errores negativos', clave: 'negativos' },
  { variable: 'metamemoria_pos', rotulo: 'Errores positivos', clave: 'positivos' },
]

const EN_LETRAS = ['cero', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve']

/** «Creo que cinco». */
export const decirPrediccion = ({ prediccion }: Pick<EnsayoCalificado, 'prediccion'>) =>
  `Creo que ${EN_LETRAS[prediccion]}`

const anunciarTotal = ({ recordadas }: EnsayoCalificado) =>
  recordadas === 1 ? 'Fue una palabra.' : `Fueron ${EN_LETRAS[recordadas]} palabras.`

const PALABRAS_A_LEER = `${PALABRAS_DE_METAMEMORIA.join(', ')}.`

export const decidirPrimero = (): Decision =>
  preguntar(
    'metamemoria.consigna',
    'Vas a empezar el primer ensayo. ¿Qué haces primero?',
    si(
      'Preguntarle cuántas de las nueve palabras cree que aprenderá',
      'La predicción va antes de oír la lista: después ya no sería una predicción.',
    ),
    no('Leer la lista y preguntarle después cuántas cree que recordará', 'Ya habría notado cuántas retuvo.'),
    no('Leer la lista y pedirle que la repita', 'Falta la predicción, que es lo que se compara con el resultado.'),
  )

const decidirDonde = (ensayo: EnsayoCalificado): Decision =>
  preguntar(
    'metamemoria.prediccion',
    `Contesta: «${decirPrediccion(ensayo)}». ¿Dónde lo anotas?`,
    si('Arriba de la columna, en Predicción', 'Va en la línea de predicción de ese ensayo.'),
    no('Abajo de la columna, en Total', 'El total es lo que recuerde de verdad.', 'metamemoria.total'),
    no('En ningún sitio hasta saber si acierta', 'Se anota en el momento. Después se confunde con el total.'),
  )

/** No da un número, o da dos. */
export const decidirSinNumero = (duda: string): Decision =>
  preguntar(
    'metamemoria.prediccion',
    `Contesta: «${duda}». ¿Dice el manual qué hacer?`,
    si(NO_LO_INDICA, 'Aquí se le pide un solo número, sin proponerle ninguno.'),
    ...(/\bo\b/.test(duda)
      ? [
          no('Sí: anotar el más alto', 'No lo dice, y elegirías tú por la persona.'),
          no('Sí: anotar el punto medio', 'No lo dice. La predicción tiene que ser suya.'),
        ]
      : [
          no('Sí: anotar un cero', 'No lo dice, y un cero significa que cree que no recordará ninguna.'),
          no('Sí: seguir sin predicción', 'Sin un número no hay error que calcular en ese ensayo.'),
        ]),
  )

const decidirOrden = (primera: string): Decision =>
  preguntar(
    'metamemoria.orden-libre',
    `Empieza por «${primera}», que es la última de la lista. ¿Qué haces?`,
    si('Nada: puede decirlas en cualquier orden', 'No es un requisito que siga el orden de la lista.'),
    no('Pedirle que empiece por «Pera»', 'El orden es libre. Ordenarlas es otra subprueba, la 3.'),
    no('Contar un error de orden', 'Aquí no existe ese error.'),
  )

const decidirRegistro = (): Decision =>
  preguntar(
    'metamemoria.registro',
    '¿Cómo anotas las palabras que va diciendo?',
    si('Con un número junto a cada una, según el orden en que la dice', 'Así queda también cómo las recuperó.'),
    no('Con una marca de visto en las que acierta', 'Se pierde el orden, y las que no son de la lista.'),
    no('Solo con el total al final', 'No podrías revisar qué dijo ni contar repeticiones.'),
  )

/** Lo que se le dice al terminar un ensayo. */
export const decidirQueDecir = ({ recordadas, numero }: EnsayoCalificado): Decision =>
  preguntar(
    'metamemoria.decir-total',
    `Recordó ${recordadas}. ¿Qué haces antes del ensayo ${numero + 1}?`,
    si(
      `Decirle que fueron ${recordadas} y volver a preguntarle cuántas cree que aprenderá`,
      'Así puede ajustar su predicción con lo que acaba de pasar.',
    ),
    no('Volver a preguntarle, sin decirle cuántas fueron', 'El manual pide mencionar el total. Sin él, predice a ciegas.'),
    no('Decirle cuáles le faltaron', 'Solo se menciona cuántas. Le darías una pista para el siguiente.'),
  )

export const decidirComoLeer = (): Decision =>
  preguntar(
    'metamemoria.lectura',
    'Ya dio su nueva predicción. ¿Cómo lees la lista esta vez?',
    si('Las nueve, en el mismo orden', 'La consigna dice «las mismas palabras en el mismo orden».'),
    no('Solo las que le faltaron', 'Se leen siempre las nueve, también las que ya sabe.'),
    no('Las nueve, en otro orden', 'El orden es el mismo en los cinco ensayos.'),
  )

/** Dijo las nueve antes del quinto ensayo, o llegó al último. */
export const decidirSiSigue = ({ numero, comenta }: EnsayoCalificado): Decision =>
  numero < ENSAYOS_DE_METAMEMORIA
    ? preguntar(
        'metamemoria.cinco',
        `Recordó las nueve en el ensayo ${numero} y pregunta: «${comenta}» ¿Qué haces?`,
        si(
          `Decirle que fueron nueve y hacer el ensayo ${numero + 1}`,
          'Se completan los cinco, aunque ya las haya aprendido todas.',
        ),
        no('Terminar: ya las aprendió', 'Eso vale en Ordenamiento. Aquí se hacen siempre los cinco.'),
        no(
          `Terminar y anotar 9 en el ensayo ${numero + 1}`,
          'Un ensayo que no se hizo no se puede anotar. Y falta su predicción.',
        ),
      )
    : preguntar(
        'metamemoria.cinco',
        'Terminó el quinto ensayo. ¿Qué haces?',
        si('Decirle cuántas fueron y terminar', 'Son cinco ensayos, las recuerde todas o no.'),
        no('Hacer otro, por si llega a las nueve', 'Son cinco. No se trata de que las aprenda todas.'),
        no('Preguntarle cuántas recordaría en un sexto', 'Una predicción sin ensayo no se puede comparar con nada.'),
      )

/** Lo que hay que clasificar en un ensayo, con su motivo. */
function clasificar(ensayo: EnsayoCalificado): { razones: Razon[]; decisiones: Decision[] } {
  const razones: Razon[] = []
  const decisiones: Decision[] = []
  ensayo.dichas.forEach((palabra, i) => {
    const tipo = ensayo.tipos[i]
    if (tipo === 'intrusión') {
      const texto = `«${palabra}» no está en la lista: es una intrusión.`
      razones.push({ texto, regla: 'metamemoria.intrusion' })
      decisiones.push(
        preguntar(
          'metamemoria.intrusion',
          `Dijo «${palabra.toLowerCase()}». ¿Cómo cuenta?`,
          si('Como intrusión, y no suma en el total', texto),
          no('Como una palabra más del total', 'El total son las de la lista.', 'metamemoria.total'),
          no('No se anota', 'Se escribe todo lo que dice, también lo ajeno.', 'metamemoria.registro'),
        ),
      )
    }
    if (tipo !== 'perseveración') return
    const ajena = !(PALABRAS_DE_METAMEMORIA as readonly string[]).includes(palabra)
    const texto = ajena
      ? `«${palabra}» ya apareció en otro ensayo: desde la segunda vez es perseveración.`
      : `Dijo «${palabra.toLowerCase()}» dos veces en este ensayo: la segunda es perseveración.`
    razones.push({ texto, regla: 'metamemoria.perseveracion' })
    decisiones.push(
      preguntar(
        'metamemoria.perseveracion',
        ajena
          ? `Vuelve a decir «${palabra.toLowerCase()}», la intrusión del ensayo anterior. ¿Cómo cuenta?`
          : `Dice «${palabra.toLowerCase()}» por segunda vez. ¿Cómo cuenta?`,
        si('Como perseveración, y no suma en el total', texto),
        ajena
          ? no('Como otra intrusión', 'Solo la primera vez es intrusión.', 'metamemoria.intrusion')
          : no('Como una intrusión', 'Es de la lista. Lo que hace es repetirla.', 'metamemoria.intrusion'),
        no('Como una palabra más del total', 'Cada palabra cuenta una vez.', 'metamemoria.total'),
      ),
    )
  })
  return { razones, decisiones }
}

export function guionDeMetamemoria(
  caso: CasoDeMetamemoria,
): Paso<Escena<MesaDeVoz, HojaDeMetamemoria>>[] {
  const { persona } = caso
  const ensayos = leerEnsayos(caso)
  const guion = abrirGuion<MesaDeVoz, HojaDeMetamemoria>({
    mesa: SILENCIO,
    hoja: HOJA_DE_METAMEMORIA,
    segundo: null,
  })
  const anotar = (totales: readonly Total[]) => {
    const { hoja } = guion.escena()
    const nuevos = Object.fromEntries(totales.map(({ clave, valor }) => [clave, valor]))
    guion.poner({ hoja: { ...hoja, totales: { ...hoja.totales, ...nuevos } } })
  }

  ensayos.forEach((ensayo, i) => {
    const { numero, clave, prediccion, duda, dichas, recordadas, comenta } = ensayo
    const anterior = ensayos[i - 1]
    const donde = `Ensayo ${numero}`
    const pregunta = anterior
      ? [conTusPalabras(anunciarTotal(anterior)), literal('metamemoria.consigna-2')]
      : literal('metamemoria.consigna')
    const porQuePregunta: Razon = anterior
      ? { texto: 'Se le dice cuántas fueron y se pregunta de nuevo.', regla: 'metamemoria.decir-total' }
      : { texto: 'La pregunta va antes de leer nada.', regla: 'metamemoria.consigna' }
    const antesDePreguntar = anterior
      ? anterior.recordadas === PALABRAS_DE_METAMEMORIA.length
        ? [decidirSiSigue(anterior)]
        : i === 1
          ? [decidirQueDecir(anterior)]
          : []
      : [decidirPrimero()]

    guion.poner({
      mesa: { ...SILENCIO, aparte: duda ?? decirPrediccion(ensayo) },
      hoja: { ...guion.escena().hoja, abierto: clave },
    })
    if (duda) {
      guion.paso({
        donde,
        titulo: 'No da un solo número',
        dice: pregunta,
        hace: `«${duda}.»`,
        razones: [porQuePregunta],
        empieza: 'evaluador',
        decision: [...antesDePreguntar, decidirSinNumero(duda)],
      })
      guion.poner({ mesa: { ...SILENCIO, aparte: decirPrediccion(ensayo) } })
    }
    const { hoja } = guion.escena()
    guion.poner({ hoja: { ...hoja, predicciones: { ...hoja.predicciones, [clave]: prediccion } } })
    guion.paso({
      donde,
      titulo: `Predice ${prediccion}`,
      dice: duda ? conTusPalabras('Dígame un número. ¿Cuántas cree?') : pregunta,
      hace: `«${decirPrediccion(ensayo)}.»`,
      anota: `${prediccion} en Predicción, arriba de la columna.`,
      razones: duda
        ? [{ texto: 'Un solo número, y que sea suyo.', silencio: 'metamemoria.no-predice' }]
        : [
            porQuePregunta,
            ...(i === 0
              ? [{ texto: 'Se anota arriba, antes de seguir.', regla: 'metamemoria.prediccion' } as const]
              : []),
          ],
      empieza: 'evaluador',
      decision: duda ? [] : [...antesDePreguntar, ...(i === 0 ? [decidirDonde(ensayo)] : [])],
    })

    guion.poner({ mesa: { ...SILENCIO, lee: PALABRAS_DE_METAMEMORIA } })
    guion.paso({
      donde,
      titulo: i === 0 ? 'Lee las nueve palabras' : 'Lee otra vez la lista',
      dice: leerDelProtocolo(PALABRAS_A_LEER, 'subprueba 13'),
      hace: 'Escucha.',
      razones: [
        i === 0
          ? { texto: 'Seguidas y con pausa, todas con el mismo tono.', silencio: 'metamemoria.ritmo' }
          : { texto: 'Las mismas y en el mismo orden.', regla: 'metamemoria.lectura' },
      ],
      empieza: 'evaluador',
      ...(i === 1 && { decision: decidirComoLeer() }),
    })

    const { razones, decisiones } = clasificar(ensayo)
    guion.poner({
      mesa: { ...SILENCIO, dice: dichas, aparte: comenta ?? null },
      hoja: anotarEnsayo(guion.escena().hoja, clave, dichas),
    })
    const total = totalesDeMetamemoria(caso, guion.escena().hoja).porEnsayo[i]!
    anotar([total])
    const empiezaPorElFinal = i === 0 && dichas[0] === PALABRAS_DE_METAMEMORIA.at(-1)
    guion.paso({
      donde,
      titulo: `Recuerda ${recordadas}`,
      dice: CALLA,
      hace: `«${dichas.join(', ')}.»${comenta ? ` «${comenta}»` : ''}`,
      anota: `Los números del 1 al ${dichas.length}, junto a las palabras, y ${recordadas} en Total.`,
      razones: [
        ...(empiezaPorElFinal
          ? [{ texto: 'Puede decirlas en cualquier orden.', regla: 'metamemoria.orden-libre' } as const]
          : []),
        ...razones,
        ...(razones.length === 0
          ? [{ texto: total.porque, regla: 'metamemoria.total' } as const]
          : [{ texto: `De la lista son ${recordadas}: es lo que se le dirá.`, silencio: 'metamemoria.avisar-error' } as const]),
      ],
      decision: [
        ...(i === 0 ? [decidirRegistro()] : []),
        ...(empiezaPorElFinal ? [decidirOrden(dichas[0]!)] : []),
        ...decisiones,
        ...(decisiones.length > 0
          ? [
              pedirCifra(
                'metamemoria.total',
                `Dijo ${contar(dichas.length, 'palabra', 'palabras')} en el ensayo ${numero}. ¿Cuánto escribes en Total?`,
                recordadas,
                total.porque,
                total.trampas,
              ),
            ]
          : []),
      ],
    })
  })

  const ultimo = ensayos.at(-1)!
  guion.poner({ mesa: SILENCIO, hoja: { ...guion.escena().hoja, abierto: null } })
  guion.paso({
    donde: 'Final',
    titulo: 'Se completan los cinco ensayos',
    dice: conTusPalabras(`${anunciarTotal(ultimo)} Hemos terminado con la lista. Gracias.`),
    razones: [{ texto: 'Siempre son cinco.', regla: 'metamemoria.cinco' }],
    empieza: 'evaluador',
    decision: decidirSiSigue(ultimo),
  })

  guion.poner({ mesa: null })
  const { errores, alPie } = totalesDeMetamemoria(caso, guion.escena().hoja)
  anotar(errores)
  // Uno de cada lado basta para practicar la resta: los demás son la misma cuenta.
  const mayor = (signo: 1 | -1) =>
    ensayos
      .filter(({ diferencia }) => diferencia * signo > 0)
      .sort((una, otra) => Math.abs(otra.diferencia) - Math.abs(una.diferencia))[0]
  const muestras = [mayor(-1), mayor(1)].flatMap((una) => (una ? [una] : []))
  guion.paso({
    donde: 'Calificación',
    titulo: 'El error de cada ensayo',
    anota: `${enumerar(errores.map(({ valor }) => String(valor)))}, en la fila Error.`,
    razones: muestras.map(({ numero }) => ({
      texto: `Ensayo ${numero}: ${errores[numero - 1]!.porque}`,
      regla: 'metamemoria.error',
    })),
    empieza: 'evaluador',
    decision: muestras.map(({ numero, prediccion, recordadas }) => {
      const { valor, porque, trampas } = errores[numero - 1]!
      return pedirCifra(
        'metamemoria.error',
        `Ensayo ${numero}: predijo ${prediccion} y recordó ${recordadas}. ¿Cuánto escribes en Error?`,
        valor,
        porque,
        trampas,
        { conSigno: true },
      )
    }),
  })
  contarTotales(guion, alPie)
  pasarAlResumen(
    guion,
    persona,
    puntuacionesDe(persona, RESUMEN_DE_METAMEMORIA, guion.escena().hoja.totales),
  )
  return guion.pasos
}
