import { contar } from '../../ui/textos'
import { detenerse, type Momento, type Reto } from '../reto'
import {
  clavesDe,
  limiteDe,
  nombreDeTarea,
  terminaLa,
  torresEn,
  type CasoDeHanoi,
  type TareaDeHanoi,
} from './casos'
import {
  decidirColocacion,
  decidirEnLaMano,
  decidirSiRecuerda,
  decidirSuspendida,
  decidirTareas,
  TORRE_SIN_PONER,
  torrePuesta,
  type MesaDeHanoi,
} from './guion'
import { rayasDe, totalesDeHanoi, trampasAlContar, type HojaDeHanoi } from './hoja'

/** La tarea a la que pertenece cada momento. `null` antes de empezar. */
type MomentoDeHanoi = Momento & { tarea: TareaDeHanoi | null }

function momentosDe(caso: CasoDeHanoi): MomentoDeHanoi[] {
  return [
    { ...detenerse('Antes de empezar', decidirTareas(caso)), tarea: null },
    { ...detenerse('Antes de empezar', decidirColocacion()), tarea: null },
    ...caso.tareas.flatMap((tarea, i): MomentoDeHanoi[] => {
      const { discos } = tarea
      const limite = limiteDe(caso, discos)
      const { movimientos, tipo1, tipo2, conOtroEnLaMano } = clavesDe(caso, tarea)
      const donde = nombreDeTarea(discos)
      return [
        {
          tipo: 'acto',
          donde,
          antes:
            i === 0
              ? 'Di la consigna en voz alta, de memoria: al final podrás compararla. Con «Comience», pon en marcha el cronómetro. Haz una raya por movimiento y otra por cada error.'
              : 'Dile lo que toca con cuatro discos y pon el cronómetro otra vez en marcha.',
          empezar: i === 0 ? 'Comience' : 'Ya se lo dije',
          termina: terminaLa(tarea),
          reloj: {
            limite,
            casilla: `tiempo-${discos}`,
            reglas: { limite: 'hanoi.limite', tiempo: 'hanoi.tiempo' },
          },
          tarea,
        },
        ...(tipo1 + tipo2 > 0 ? [{ ...detenerse(donde, decidirSiRecuerda()), tarea }] : []),
        ...(conOtroEnLaMano > 0 ? [{ ...detenerse(donde, decidirEnLaMano()), tarea }] : []),
        ...(terminaLa(tarea) > limite
          ? [{ ...detenerse(donde, decidirSuspendida(movimientos, limite)), tarea }]
          : []),
      ]
    }),
  ]
}

export const RETO_DE_HANOI: Reto<CasoDeHanoi, MesaDeHanoi, HojaDeHanoi> = {
  momentos: momentosDe,
  mesaEn(caso, momento, segundo) {
    const actual = momentosDe(caso)[momento]
    if (!actual) return null
    const { tarea, tipo } = actual
    if (!tarea) return TORRE_SIN_PONER
    const { discos } = tarea
    if (tipo === 'acto') {
      return segundo === null
        ? torrePuesta(discos)
        : { discos, torres: torresEn(tarea, segundo) }
    }
    return { discos, torres: torresEn(tarea, limiteDe(caso, discos)) }
  },
  abrir: (hoja, caso, momento) => ({
    ...hoja,
    abierta: momentosDe(caso)[momento]?.tarea?.discos ?? null,
  }),
  totales: ({ tareas }, hoja) =>
    totalesDeHanoi(
      tareas.map(({ discos }) => discos),
      hoja,
    ),
  cotejarHoja(cotejo, caso, { rayas }) {
    const escribir = (cuantas: number) => contar(cuantas, 'raya', 'rayas')
    for (const tarea of caso.tareas) {
      const suyas = rayas[tarea.discos]
      const correctas = rayasDe(caso, tarea)
      const { tipo1 } = clavesDe(caso, tarea)
      const donde = nombreDeTarea(tarea.discos)
      const nadaAnotado = suyas.movimientos === 0
      const trampa = trampasAlContar(caso, tarea).find(({ valor }) => valor === suyas.movimientos)
      cotejo.comparar({
        regla: 'hanoi.movimientos',
        donde: `${donde}, movimientos`,
        tuyo: escribir(suyas.movimientos),
        correcto: escribir(correctas.movimientos),
        porque: trampa?.porque ?? 'Una por cada paso de un poste a otro, también los que regresan.',
      })
      // Con la hoja vacía, acertar que no hubo errores no demuestra nada.
      if (!nadaAnotado || correctas.tipo1 > 0) {
        // Pasar un disco con otro en la mano: el manual no dice de qué tipo es. Valen las dos.
        const bien = suyas.tipo1 === tipo1 || suyas.tipo1 === correctas.tipo1
        cotejo.comparar({
          regla: 'hanoi.tipo-1',
          donde: `${donde}, error tipo 1`,
          tuyo: escribir(bien ? correctas.tipo1 : suyas.tipo1),
          correcto: escribir(correctas.tipo1),
          porque: 'Una cada vez que mueve más de un disco a la vez.',
        })
      }
      if (!nadaAnotado || correctas.tipo2 > 0) {
        cotejo.comparar({
          regla: 'hanoi.tipo-2',
          donde: `${donde}, error tipo 2`,
          tuyo: escribir(suyas.tipo2),
          correcto: escribir(correctas.tipo2),
          porque: 'Una cada vez que pone un disco encima de otro más pequeño.',
        })
      }
    }
  },
  consignas: ({ tareas }) => [
    { cuando: 'Con la torre de tres en su sitio', cita: 'hanoi.consigna' },
    ...(tareas.length > 1
      ? [{ cuando: 'Con la de cuatro ya colocada', cita: 'hanoi.consigna-4' } as const]
      : []),
  ],
}
