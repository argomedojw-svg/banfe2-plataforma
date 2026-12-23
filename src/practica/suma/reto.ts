import type { CasoDeSerie } from '../series/casos'
import { decidirDedos } from '../series/guion'
import { actoDeSerie, crearRetoDeSerie, type MomentoDeSerie } from '../series/reto'
import { detenerse } from '../reto'
import { decidirEdad } from './guion'

function momentosDe(caso: CasoDeSerie): MomentoDeSerie[] {
  return [
    ...decidirEdad(caso).map((decision) => ({
      tarea: null,
      momento: detenerse('Antes de empezar', decision),
    })),
    ...caso.tareas.flatMap((tarea): MomentoDeSerie[] => {
      const acto = actoDeSerie(tarea, 'suma.parar')
      return [
        { tarea, momento: acto },
        ...(tarea.sucesos.some(({ tipo }) => tipo === 'dedos')
          ? [{ tarea, momento: detenerse(acto.donde, decidirDedos('suma')) }]
          : []),
      ]
    }),
  ]
}

export const RETO_DE_SUMA = crearRetoDeSerie({
  momentosDe,
  tachadas: () => [],
  consignas: () => [{ cuando: 'Para empezar', cita: 'suma.consigna' }],
})
