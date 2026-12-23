import { SERIES, serieImpresa } from '../../motor'
import { conTusPalabras, no, NO_LO_INDICA, preguntar, si, type Escena } from '../guion'
import {
  abrirGuionDeSerie,
  aplicarTarea,
  calificarCaso,
  tomarElTiempo,
} from '../series/guion'
import { TAREAS, type CasoDeSerie } from '../series/casos'
import type { HojaDeSerie } from '../series/hoja'
import type { Decision, Paso } from '../tipos'
import type { MesaDeVoz } from '../voz'

const { maximo } = SERIES.suma
const ULTIMO_IMPRESO = serieImpresa('suma').at(-1)!
const { donde } = TAREAS.suma

/** Solo se duda con quien tiene la edad mínima. */
export function decidirEdad({ persona }: CasoDeSerie): Decision[] {
  if (persona.edad > 9) return []
  return [
    preguntar(
      'suma.edad',
      `${persona.nombre} tiene ${persona.edad} años. ¿Se le aplica la suma?`,
      si('Sí', 'Se aplica desde los 8 años.'),
      no('No: es para mayores de 10', 'Desde los 10 se aplica la tarea B de la resta, no la suma.'),
      no('Solo hasta el 51, la mitad', 'No hay una versión corta: es la misma con cualquier edad.'),
    ),
    preguntar(
      'suma.limite',
      'A su edad puede tardar. ¿Cuándo la suspendes, si no ha terminado?',
      si('A los cinco minutos', 'Es el límite, con cualquier edad.'),
      no('En el primer error', 'Un error no detiene la prueba: puede seguir bien desde ahí.'),
      no('Nunca: se espera a la respuesta 20', 'El manual pide suspenderla a los cinco minutos.'),
    ),
  ]
}

const decidirConsigna = (): Decision =>
  preguntar(
    'suma.consigna',
    'Tienes el cronómetro listo. ¿Qué dices?',
    si(
      '«Vamos a hacer una suma. Comenzando desde el uno, tiene que sumar de cinco en cinco; yo le diré cuándo parar. Comience.»',
      'Es la consigna del manual, completa.',
    ),
    no(
      '«Sume de cinco en cinco, empezando por el uno, hasta llegar a 100. Comience.»',
      'Le pones una meta que la prueba no da, y además falsa: la serie pasa del 96 al 101.',
    ),
    no(
      '«Comenzando desde el uno, sume de cinco en cinco: seis, once… Siga usted.»',
      'El manual no da ningún ejemplo, y esas ya son sus dos primeras respuestas.',
    ),
  )

const decidirParar = (numero: number): Decision =>
  preguntar(
    'suma.parar',
    `Dice ${numero}, y con ese ya llenó las 20 casillas. ¿Qué haces?`,
    si(
      'Le digo que pare y detengo el cronómetro',
      'La consigna le prometió que le avisarías. Si no lo haces, seguirá sumando.',
    ),
    no('Espero a que pare por su cuenta', 'Le dijiste que tú le avisarías: va a seguir.'),
    no(
      'Dejo que siga hasta los cinco minutos',
      'El límite es para suspender. El máximo son 20 aciertos, y ya no quedan casillas.',
      'suma.limite',
    ),
  )

const decidirSaltado = (numero: number, lugar: number): Decision =>
  preguntar(
    'suma.parar',
    `Dice ${numero}, el último número impreso, pero es su respuesta ${lugar}. ¿Dice el manual si paras aquí?`,
    si(NO_LO_INDICA, 'Aquí se espera a la respuesta 20: así tiene las mismas oportunidades que cualquiera.'),
    no('Sí: el 101 es el final', 'No lo dice. Si paras, le falta una suma que podía acertar.'),
    no('Sí: se le pide que repita la que se saltó', 'No lo dice, y sería avisarle de su error.'),
  )

export function guionDeSuma(caso: CasoDeSerie): Paso<Escena<MesaDeVoz, HojaDeSerie>>[] {
  const { persona, tareas } = caso
  const guion = abrirGuionDeSerie()
  guion.paso({
    donde: 'Antes de empezar',
    titulo: 'A quién se aplica',
    razones: [
      { texto: `Tiene ${persona.edad} años, y se aplica desde los 8.`, regla: 'suma.edad' },
      { texto: 'Con cualquier edad, el máximo son cinco minutos.', regla: 'suma.limite' },
    ],
    empieza: 'evaluador',
    decision: decidirEdad(caso),
  })
  for (const tarea of tareas) {
    aplicarTarea(guion, tarea, {
      razones: [
        {
          texto: 'Completa, con «yo le diré cuándo parar». Con «Comience» se pone en marcha el reloj.',
          regla: 'suma.consigna',
        },
      ],
      decisiones: [decidirConsigna()],
      final: {
        aparte: (indice, numero) => indice + 1 === maximo || numero === ULTIMO_IMPRESO,
        contarAparte(_, __, indice) {
          const lugar = indice + 1
          const numero = guion.escena().hoja.anotadas.suma!.at(-1)!
          if (lugar < maximo) {
            return guion.paso({
              donde,
              titulo: `Dice ${numero}, y no es la última`,
              hace: `Dice: ${numero}.`,
              anota: `${numero}, en la casilla ${lugar}.`,
              razones: [
                {
                  texto: `Se saltó un número: es su respuesta ${lugar}, no la 20. Aquí se le deja una más.`,
                  silencio: 'suma.parar',
                },
              ],
              decision: decidirSaltado(numero, lugar),
            })
          }
          const tiempo = tomarElTiempo(guion, tarea)
          guion.paso({
            donde,
            titulo: 'La respuesta 20: hasta aquí',
            dice: conTusPalabras('Hasta ahí, gracias.'),
            hace: `Dice: ${numero}.`,
            anota: `${numero}, y ${guion.escena().segundo} en «Tiempo».`,
            razones: [
              { texto: 'Hay que avisarle: se le dijo que lo harías.', regla: 'suma.parar' },
              { texto: 'El reloj se detiene al terminar la prueba.', regla: 'suma.tiempo' },
            ],
            decision: [decidirParar(numero), ...tiempo],
          })
        },
        terminar: () => {},
      },
    })
  }
  calificarCaso(guion, caso)
  return guion.pasos
}
