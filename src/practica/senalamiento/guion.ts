import { calificarSenalamiento, type Senalamiento } from '../../motor'
import { conMayuscula, escribirReloj } from '../../ui/textos'
import { contarTotales, pasarAlResumen, pasarASegundos } from '../cierre'
import { puntuacionesDe, type FilaDeResumen } from '../codigos'
import {
  conArticulo,
  conPreposicion,
  decirComoSeTocan,
  LAMINA_QUIETA,
  type MesaDeLamina1,
} from '../figuras'
import {
  abrirGuion,
  CALLA,
  conTusPalabras,
  literal,
  no,
  NO_LO_INDICA,
  preguntar,
  si,
  type Escena,
} from '../guion'
import type { Decision, Paso, Razon } from '../tipos'
import { totalesDeSenalamiento } from './calificacion'
import {
  figurasDe,
  HOJA_DE_SENALAMIENTO,
  LIMITE,
  type CasoDeSenalamiento,
  type HojaDeSenalamiento,
} from './casos'

export const RESUMEN_DE_SENALAMIENTO: readonly FilaDeResumen[] = [
  { variable: 'senalamiento_tiempo', rotulo: 'Tiempo', clave: 'tiempo' },
  { variable: 'senalamiento_perseveraciones', rotulo: 'Perseveraciones', clave: 'perseveraciones' },
  { variable: 'senalamiento_aciertos', rotulo: 'Aciertos', clave: 'aciertos' },
]

const decidirConsigna = (): Decision =>
  preguntar(
    'senalamiento.consigna',
    'La lámina 1 está sobre la mesa. ¿Qué dices, mientras señalas el ejemplo?',
    si(
      '«En esta lámina señale con su dedo una figura distinta cada vez. No deben estar juntas: si señala esta, no puede señalar la de su derecha, ni la de abajo, ni la de la diagonal. Debe señalar todas, pero trate de no repetir ninguna. Avíseme cuando haya terminado.»',
      'Lleva las cinco condiciones: distintas, separadas, todas, sin repetir y avisar al final. Aquí va abreviada; al aplicar se dice la literal.',
    ),
    no(
      '«Señale todas las figuras, una por una y sin repetir ninguna. Avíseme cuando haya terminado.»',
      'Falta que no pueden estar juntas, ni al lado ni en diagonal. Sin eso, no sabrá por qué pierde aciertos.',
    ),
    no(
      '«Señale todas las figuras sin repetir. Puede ir por filas para no perderse.»',
      'Le regala la estrategia. Organizarse por su cuenta es lo que mide la prueba.',
    ),
  )

/** Qué hacer después de oír cómo repite la instrucción. */
export function decidirSiEmpieza({ persona, repite }: CasoDeSenalamiento): Decision {
  const pregunta = `${persona.nombre} repite: «${repite.dice}». ¿Qué haces?`
  return repite.basta
    ? preguntar(
        'senalamiento.repita',
        pregunta,
        si('Decirle que puede empezar', 'Recogió las condiciones con sus palabras: comprendió la tarea.'),
        no(
          'Pedirle que la repita palabra por palabra',
          'El manual busca que comprenda la tarea, no que memorice la frase.',
        ),
        no(
          'Hacer antes un ensayo de prueba',
          'El manual no prevé ensayos de prueba, y practicaría con la misma lámina.',
        ),
      )
    : preguntar(
        'senalamiento.repita',
        pregunta,
        si(
          'Volver a darle la instrucción',
          'Le falta que no pueden estar juntas y que no debe repetir. El manual permite repetirla.',
        ),
        no(
          'Decirle que puede empezar',
          'Recordó solo una parte. Los errores que vengan pueden ser de comprensión y no de memoria.',
        ),
        no(
          'Corregirle durante la prueba, cuando se equivoque',
          'Sería ayudarle mientras responde. Se aclara antes de empezar.',
        ),
      )
}

export const decidirSiNombra = (nombre: string): Decision =>
  preguntar(
    'senalamiento.no-verbalizar',
    `${nombre} empieza a decir en voz alta lo que señala. ¿Qué haces?`,
    si(
      'Pedirle que las señale sin nombrarlas',
      'El manual pide procurar que no se verbalicen. No da las palabras, así que las pones tú.',
    ),
    no('Dejar que siga: no afecta a la prueba', 'Oírse le ayuda a recordar lo que ya señaló.'),
    no('Suspender y volver a empezar', 'El manual no prevé empezar otra vez, y ya vio la lámina.'),
  )

interface Lectura {
  titulo: string
  razones: Razon[]
  anota: string
  decision?: Decision
}

function leerSenalamiento(
  { orden, figura, tipo, juntoALaAnterior }: Senalamiento,
  anterior: Senalamiento | undefined,
  primero: number,
): Lectura {
  const suya = conArticulo(figura)
  const junto = `junto ${conPreposicion('a', figura)}`
  const anota = `${orden} ${junto}.`
  const donde = anterior && juntoALaAnterior ? decirComoSeTocan(figura, anterior.figura) : ''
  const queEs = `Señalamiento ${orden}. ${donde}. ¿Cómo cuenta?`
  if (tipo === 'perseveración') {
    const porque = `Ya la había señalado: era la número ${primero}. Lleva los dos números y cuenta como perseveración.`
    return {
      titulo: 'Repite una figura',
      anota: `${orden} ${junto}, además del ${primero} que ya tenía.`,
      razones: [{ texto: porque, regla: 'senalamiento.perseveracion' }],
      decision: preguntar(
        'senalamiento.registro',
        `Vuelve a señalar ${suya}, que ya llevaba el ${primero}. ¿Qué anotas?`,
        si(`Un ${orden}, además del ${primero}`, porque),
        no(
          `Nada: ya tiene su ${primero}`,
          'Sin el segundo número se pierde la perseveración y se descuadra el orden de las demás.',
        ),
        no(
          `Cambiar el ${primero} por un ${orden}`,
          'Los dos números se conservan: dicen cuándo la señaló cada vez.',
        ),
      ),
    }
  }
  if (tipo === 'contigua' && orden === 12) {
    return {
      titulo: 'El 12, junto a la anterior',
      anota,
      razones: [
        {
          texto:
            'El texto dice «a partir de 12» y el ejemplo, «más de 12». Aquí se cuenta desde el 13, así que este no es acierto.',
          silencio: 'senalamiento.doce',
        },
      ],
      decision: preguntar(
        'senalamiento.desde-12',
        `${donde}, y es el señalamiento 12. ¿Queda claro en el manual si es acierto?`,
        si(
          NO_LO_INDICA,
          'Una frase dice «a partir de 12» y otra «más de 12». Con el ejemplo como guía, la aplicación cuenta desde el 13.',
        ),
        no('Sí: es acierto', 'La frase «a partir de 12» lo permitiría, pero el ejemplo dice «más de 12».'),
        no(
          'Sí: no es acierto, como en todo el protocolo',
          'La regla cambia más adelante: desde el 13 las contiguas sí pueden contar.',
        ),
      ),
    }
  }
  if (tipo === 'contigua') {
    const porque = 'Está junto a la anterior y todavía no van 12: se anota, pero no es acierto.'
    return {
      titulo: 'Junto a la anterior: no es acierto',
      anota,
      razones: [{ texto: porque, regla: 'senalamiento.contigua' }],
      decision: preguntar(
        'senalamiento.contigua',
        queEs,
        si('Se anota, pero no es acierto', porque),
        no('Es un acierto: no la había señalado', 'Es nueva, pero está pegada a la anterior.'),
        no(
          'Es una perseveración',
          'Perseverar es volver a una figura ya señalada. Esta aparece por primera vez.',
          'senalamiento.perseveracion',
        ),
      ),
    }
  }
  if (juntoALaAnterior) {
    const porque = `Está junto a la anterior, pero ya hizo más de 12 señalamientos: es acierto.`
    return {
      titulo: 'Junto a la anterior: ya es acierto',
      anota,
      razones: [{ texto: porque, regla: 'senalamiento.desde-12' }],
      decision: preguntar(
        'senalamiento.desde-12',
        queEs,
        si('Es un acierto', porque),
        no(
          'No es acierto: está junto a la anterior',
          'Esa regla vale al inicio. Después de 12 señalamientos, una contigua ya puede contar.',
        ),
        no(
          'No es acierto: todavía no lleva 12 aciertos',
          'Se cuentan los señalamientos, «sean correctos o no», no los aciertos.',
        ),
      ),
    }
  }
  return {
    titulo: anterior ? 'Separada de la anterior' : 'La primera figura',
    anota,
    razones: [
      {
        texto: anterior
          ? 'Es nueva y no está junto a la anterior: acierto.'
          : 'La primera siempre es acierto: no hay ninguna anterior.',
        regla: 'senalamiento.contigua',
      },
    ],
  }
}

export function guionDeSenalamiento(
  caso: CasoDeSenalamiento,
): Paso<Escena<MesaDeLamina1, HojaDeSenalamiento>>[] {
  const { persona, senalamientos, termina, repite, nombra } = caso
  const { nombre } = persona
  const guion = abrirGuion({ mesa: LAMINA_QUIETA, hoja: HOJA_DE_SENALAMIENTO, segundo: null })

  guion.paso({
    donde: 'Antes de empezar',
    titulo: 'La consigna',
    dice: literal('senalamiento.consigna'),
    hace: 'Mira la lámina y sigue el dedo del evaluador.',
    razones: [
      {
        texto: 'Se señalan las cuatro figuras del ejemplo mientras se dice.',
        regla: 'senalamiento.consigna',
      },
    ],
    empieza: 'evaluador',
    decision: decidirConsigna(),
  })
  guion.paso({
    donde: 'Antes de empezar',
    titulo: 'Pide que la repita',
    dice: conTusPalabras('Antes de empezar, ¿me repite qué tiene que hacer?'),
    hace: `«${repite.dice}.»`,
    razones: [
      {
        texto: repite.basta
          ? 'Recogió las condiciones. Ya puede empezar.'
          : 'Le faltó una parte. Hay que darle la instrucción otra vez, antes de empezar.',
        regla: 'senalamiento.repita',
      },
    ],
    decision: decidirSiEmpieza(caso),
  })
  if (!repite.basta) {
    guion.paso({
      donde: 'Antes de empezar',
      titulo: 'Repite la instrucción',
      dice: literal('senalamiento.consigna'),
      hace: '«Ah, ya: que no estén pegados y sin repetir.»',
      razones: [
        { texto: 'Ahora sí recoge lo que faltaba.', regla: 'senalamiento.repita' },
      ],
      empieza: 'evaluador',
    })
  }
  guion.poner({ segundo: 0 })
  guion.paso({
    donde: 'Señalamiento 1',
    titulo: 'Empieza a correr el tiempo',
    dice: conTusPalabras('Puede empezar.'),
    hace: 'Recorre la lámina con la vista.',
    anota: 'Pone en marcha el cronómetro.',
    razones: [
      {
        texto: 'Esta consigna no termina en «Comience». Se mide desde que se le da la salida.',
        silencio: 'senalamiento.comienza',
      },
    ],
    empieza: 'evaluador',
    ...(nombra !== null && {
      decision: preguntar(
        'senalamiento.tiempo',
        '¿Dice el manual en qué momento se pone en marcha el cronómetro?',
        si(
          NO_LO_INDICA,
          'Pide el tiempo «empleado para terminar de señalar», sin decir desde cuándo. Aquí, desde «Puede empezar».',
        ),
        no('Sí: al decir «Comience»', 'Así es en otras subpruebas. Esta consigna no trae esa palabra.'),
        no('Sí: cuando señala la primera figura', 'No lo dice, y dejarías fuera el tiempo de mirar.'),
      ),
    }),
  })

  const { senalamientos: calificados } = calificarSenalamiento(figurasDe(caso))
  calificados.forEach((uno, i) => {
    const { orden, figura } = uno
    const enVoz = orden === nombra
    const primero = calificados.findIndex((otro) => otro.figura === figura) + 1
    const { titulo, anota, razones, decision } = leerSenalamiento(uno, calificados[i - 1], primero)
    const { hoja } = guion.escena()
    guion.poner({
      mesa: { ...LAMINA_QUIETA, dedo: figura, voz: enVoz ? conMayuscula(figura) : null },
      hoja: { ...hoja, senaladas: [...hoja.senaladas, figura] },
      segundo: senalamientos[i]!.segundo,
    })
    guion.paso({
      donde: `Señalamiento ${orden}`,
      titulo: enVoz ? 'Nombra las figuras en voz alta' : titulo,
      dice: enVoz ? conTusPalabras('Señálelas sin decir el nombre, por favor.') : CALLA,
      hace: `Señala ${conArticulo(figura)}${enVoz ? ` y dice: «${conMayuscula(figura)}»` : ''}.`,
      anota,
      razones: enVoz
        ? [
            { texto: 'Decirlas en voz alta ayuda a recordarlas.', regla: 'senalamiento.no-verbalizar' },
            { texto: 'Las palabras las pone el evaluador.', silencio: 'senalamiento.en-voz-alta' },
          ]
        : razones,
      decision: enVoz
        ? decidirSiNombra(nombre)
        : (decision ??
          (orden === 1
            ? preguntar(
                'senalamiento.registro',
                `Señala ${conArticulo(figura)}. ¿Qué anotas?`,
                si('Un 1 junto a esa figura', 'Se registra con un número el orden de cada señalamiento.'),
                no('Una marca de visto', 'La marca dice cuál señaló, pero no cuándo.'),
                no('El segundo en que la señaló', 'Solo se toma el tiempo total.'),
              )
            : undefined)),
    })
  })

  const { hoja } = guion.escena()
  guion.poner({
    mesa: LAMINA_QUIETA,
    hoja: { ...hoja, totales: { ...hoja.totales, tiempo: termina ?? LIMITE } },
    segundo: termina ?? LIMITE,
  })
  if (termina === null) {
    const porque = 'La prueba se suspende a los cinco minutos, con cualquier edad.'
    guion.paso({
      donde: 'Final',
      titulo: 'Se cumplen los cinco minutos',
      dice: conTusPalabras('Dejémoslo aquí. Gracias.'),
      hace: 'Retira la mano de la lámina. Todavía buscaba figuras.',
      anota: `${LIMITE} en Tiempo, y «suspendida» en observaciones.`,
      razones: [
        { texto: porque, regla: 'senalamiento.limite' },
        {
          texto: 'No dice qué tiempo anotar cuando se suspende. Aquí, el del límite.',
          silencio: 'senalamiento.suspendida',
        },
      ],
      decision: preguntar(
        'senalamiento.limite',
        `Van ${escribirReloj(LIMITE)} y ${nombre} sigue buscando figuras. ¿Qué haces?`,
        si('Suspender la prueba', porque),
        no('Dejar que termine: le quedan pocas', 'El límite no depende de cuántas falten.'),
        no('Decirle cuáles le faltan', 'Las omisiones son parte de lo que se mide.'),
      ),
    })
  } else {
    guion.paso({
      donde: 'Final',
      titulo: 'Avisa que terminó',
      dice: CALLA,
      hace: '«Ya está.»',
      anota: `${termina} en Tiempo.`,
      razones: [
        {
          texto: `El cronómetro marca ${escribirReloj(termina)}: son ${termina} segundos.`,
          regla: 'senalamiento.tiempo',
        },
      ],
      decision: pasarASegundos('senalamiento.tiempo', termina),
    })
  }

  contarTotales(guion, totalesDeSenalamiento(figurasDe(caso)))
  pasarAlResumen(
    guion,
    persona,
    puntuacionesDe(persona, RESUMEN_DE_SENALAMIENTO, guion.escena().hoja.totales),
  )
  return guion.pasos
}
