import { numerosDe, type CasoDeSerie } from '../series/casos'
import { decidirDedos, decidirCuandoParar } from '../series/guion'
import { actoDeSerie, crearRetoDeSerie, type MomentoDeSerie } from '../series/reto'
import { detenerse } from '../reto'
import { serieImpresa } from '../../motor'
import { leTocaLaB } from './casos'
import { decidirTareas } from './guion'

function momentosDe(caso: CasoDeSerie): MomentoDeSerie[] {
  return [
    { tarea: null, momento: detenerse('Antes de empezar', decidirTareas(caso)) },
    ...caso.tareas.flatMap((tarea): MomentoDeSerie[] => {
      const acto = actoDeSerie(tarea, 'resta.limite')
      const { donde } = acto
      const ultimo = numerosDe(tarea).at(-1)!
      const minimo = serieImpresa(tarea.serie).at(-1)!
      return [
        { tarea, momento: acto },
        ...(tarea.sucesos.some(({ tipo }) => tipo === 'dedos')
          ? [{ tarea, momento: detenerse(donde, decidirDedos(tarea.serie)) }]
          : []),
        ...(!tarea.suspendida && ultimo !== minimo
          ? [{ tarea, momento: detenerse(donde, decidirCuandoParar(tarea.serie, ultimo, minimo)) }]
          : []),
      ]
    }),
  ]
}

export const RETO_DE_RESTA = crearRetoDeSerie({
  momentosDe,
  tachadas: (caso) => (leTocaLaB(caso) ? [] : ['resta100']),
  consignas: (caso) => [
    {
      cuando: leTocaLaB(caso)
        ? 'En la tarea A y, con lo que va entre paréntesis, en la B'
        : 'En la tarea A, sin lo que va entre paréntesis',
      cita: 'resta.consigna',
    },
  ],
})
