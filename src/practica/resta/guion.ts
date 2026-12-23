import { serieImpresa } from '../../motor'
import { conTusPalabras, no, preguntar, si, type Escena } from '../guion'
import {
  abrirGuionDeSerie,
  aplicarTarea,
  calificarCaso,
  decidirCuandoParar,
  suspenderTarea,
  tomarElTiempo,
} from '../series/guion'
import { numerosDe, TAREAS, type CasoDeSerie } from '../series/casos'
import { resumenDeSerie, type HojaDeSerie } from '../series/hoja'
import type { Decision, Paso, Razon } from '../tipos'
import type { MesaDeVoz } from '../voz'
import { leTocaLaB } from './casos'

export const RESUMEN_DE_RESTA = [...resumenDeSerie('resta40'), ...resumenDeSerie('resta100')]

export function decidirTareas(caso: CasoDeSerie): Decision {
  const { nombre, edad } = caso.persona
  const pregunta = `${nombre} tiene ${edad} años. ¿Qué tareas le corresponden?`
  const soloA = 'Solo la A: 40 − 3'
  const lasDos = 'Las dos: 40 − 3 y 100 − 7'
  return leTocaLaB(caso)
    ? preguntar(
        'resta.tareas',
        pregunta,
        si(lasDos, 'La A se aplica desde los 8 años y la B, desde los 10.'),
        no(soloA, 'Eso vale a los 8 y 9 años. Desde los 10 se aplican las dos.'),
        no('Solo la B: 100 − 7', 'La B no reemplaza a la A: se aplican las dos.'),
      )
    : preguntar(
        'resta.tareas',
        pregunta,
        si(soloA, 'La B solo se aplica desde los 10 años.'),
        no(lasDos, 'La B solo se aplica desde los 10 años, aunque la A le salga bien.'),
        no('Ninguna: le falta edad', 'La A se aplica desde los 8 años.'),
      )
}

const decidirConsigna = (): Decision =>
  preguntar(
    'resta.consigna',
    'Vas a empezar con la tarea A. ¿Qué dices?',
    si(
      '«Vamos a hacer una resta. A partir del 40 tiene que restar de forma consecutiva de tres en tres, hasta que yo le diga. Comience.»',
      'Es la consigna del manual, con el 40 y de tres en tres.',
    ),
    no(
      '«Reste de tres en tres a partir del 40: 37, 34… Siga usted. Comience.»',
      'El manual no da ningún ejemplo, y esas ya son sus dos primeras respuestas.',
    ),
    no(
      '«A partir del 40, vaya restando de tres en tres hasta llegar al uno. Comience.»',
      'Le dices dónde acaba. La consigna dice «hasta que yo le diga».',
    ),
  )

const decidirReloj = (): Decision =>
  preguntar(
    'resta.limite',
    'Vas a empezar la tarea B. ¿Qué haces con el cronómetro?',
    si('Ponerlo a cero', 'Son cinco minutos para cada tarea, y cada una lleva su propio tiempo.'),
    no(
      'Dejarlo correr desde la tarea A',
      'Mezclarías los dos tiempos, y cada uno tiene su código.',
      'resta.tiempo',
    ),
    no('Nada: solo se mide la tarea A', 'Se miden las dos.', 'resta.tiempo'),
  )

export function guionDeResta(caso: CasoDeSerie): Paso<Escena<MesaDeVoz, HojaDeSerie>>[] {
  const { persona, tareas } = caso
  const conLaB = leTocaLaB(caso)
  const guion = abrirGuionDeSerie(conLaB ? [] : ['resta100'])
  guion.paso({
    donde: 'Antes de empezar',
    titulo: 'Qué tareas le corresponden',
    anota: conLaB ? 'Nada: se aplican las dos.' : 'Una raya en la tarea B: no le corresponde.',
    razones: [
      {
        texto: `Tiene ${persona.edad} años. ${conLaB ? 'La A se aplica desde los 8 y la B, desde los 10.' : 'La B solo se aplica desde los 10.'}`,
        regla: 'resta.tareas',
      },
    ],
    empieza: 'evaluador',
    decision: decidirTareas(caso),
  })
  for (const tarea of tareas) {
    const esLaA = tarea.serie === 'resta40'
    const razones: Razon[] = [
      {
        texto: `Se dice ${TAREAS[tarea.serie].consigna}. Con «Comience» se pone en marcha el reloj.`,
        regla: 'resta.consigna',
      },
      ...(esLaA
        ? []
        : [
            {
              texto: 'Cada tarea tiene sus cinco minutos: el cronómetro empieza de cero.',
              regla: 'resta.limite',
            } as const,
          ]),
    ]
    aplicarTarea(guion, tarea, {
      razones,
      decisiones: [esLaA ? decidirConsigna() : decidirReloj()],
      final: {
        terminar() {
          if (tarea.suspendida) return suspenderTarea(guion, tarea)
          const ultimo = numerosDe(tarea).at(-1)!
          const minimo = serieImpresa(tarea.serie).at(-1)!
          const seSalio = ultimo !== minimo
          const tiempo = tomarElTiempo(guion, tarea)
          guion.paso({
            donde: TAREAS[tarea.serie].donde,
            titulo: 'Hasta aquí',
            dice: conTusPalabras('Hasta ahí, gracias.'),
            hace: seSalio ? `Llegó al ${ultimo}: ya no le queda nada que restar.` : `Llegó al ${ultimo}.`,
            anota: `${guion.escena().segundo} en «Tiempo».`,
            razones: [
              seSalio
                ? {
                    texto: `Se salió de la serie y nunca dirá ${minimo}. Aquí se para al llenar las casillas.`,
                    silencio: 'resta.parar',
                  }
                : {
                    texto: `El ${minimo} es el número mínimo de esta tarea.`,
                    cita: 'resta.hasta',
                  },
              {
                texto: 'El tiempo va desde «Comience» hasta la última resta.',
                regla: 'resta.tiempo',
              },
            ],
            decision: [
              ...(seSalio ? [decidirCuandoParar(tarea.serie, ultimo, minimo)] : []),
              ...tiempo,
            ],
          })
        },
      },
    })
  }
  calificarCaso(guion, caso)
  return guion.pasos
}
