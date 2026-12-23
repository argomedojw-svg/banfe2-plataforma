import type { Variable } from '../motor'
import type { IdSubprueba } from './tipos'

/** Lo que se aplica de una vez y puede faltar por separado. */
export interface Tarea {
  /** `null` si la subprueba es una sola tarea. */
  nombre: string | null
  puntuaciones: readonly { variable: Variable; rotulo: string }[]
}

export interface Subprueba {
  id: IdSubprueba
  numero: number
  nombre: string
  tareas: readonly Tarea[]
}

/** Las 15 subpruebas, en el orden y con los rótulos de las hojas de registro del protocolo. */
export const SUBPRUEBAS: readonly Subprueba[] = [
  {
    id: 'laberintos',
    numero: 1,
    nombre: 'Laberintos',
    tareas: [
      {
        nombre: null,
        puntuaciones: [
          { variable: 'laberintos_atravesar', rotulo: 'Atravesar' },
          { variable: 'laberintos_sin_salida', rotulo: 'Sin salida (planeación)' },
          { variable: 'laberintos_tiempo', rotulo: 'Tiempo promedio' },
        ],
      },
    ],
  },
  {
    id: 'senalamiento',
    numero: 2,
    nombre: 'Señalamiento autodirigido',
    tareas: [
      {
        nombre: null,
        puntuaciones: [
          { variable: 'senalamiento_tiempo', rotulo: 'Tiempo' },
          { variable: 'senalamiento_perseveraciones', rotulo: 'Perseveraciones' },
          { variable: 'senalamiento_aciertos', rotulo: 'Aciertos' },
        ],
      },
    ],
  },
  {
    id: 'ordenamiento',
    numero: 3,
    nombre: 'Ordenamiento alfabético de palabras',
    tareas: [
      {
        nombre: 'Lista 1',
        puntuaciones: [{ variable: 'ordenamiento_1', rotulo: 'N.º de ensayo' }],
      },
      {
        nombre: 'Lista 2',
        puntuaciones: [{ variable: 'ordenamiento_2', rotulo: 'N.º de ensayo' }],
      },
      {
        nombre: 'Lista 3',
        puntuaciones: [{ variable: 'ordenamiento_3', rotulo: 'N.º de ensayo' }],
      },
    ],
  },
  {
    id: 'resta',
    numero: 4,
    nombre: 'Resta consecutiva',
    tareas: [
      {
        nombre: 'A: 40 − 3',
        puntuaciones: [
          { variable: 'resta40_aciertos', rotulo: 'Aciertos' },
          { variable: 'resta40_tiempo', rotulo: 'Tiempo' },
        ],
      },
      {
        nombre: 'B: 100 − 7',
        puntuaciones: [
          { variable: 'resta100_aciertos', rotulo: 'Aciertos' },
          { variable: 'resta100_tiempo', rotulo: 'Tiempo' },
        ],
      },
    ],
  },
  {
    id: 'suma',
    numero: 5,
    nombre: 'Suma consecutiva',
    tareas: [
      {
        nombre: null,
        puntuaciones: [
          { variable: 'suma_aciertos', rotulo: 'Aciertos' },
          { variable: 'suma_tiempo', rotulo: 'Tiempo' },
        ],
      },
    ],
  },
  {
    id: 'cartas',
    numero: 6,
    nombre: 'Clasificación de cartas',
    tareas: [
      {
        nombre: null,
        puntuaciones: [
          { variable: 'cartas_aciertos', rotulo: 'Aciertos' },
          { variable: 'cartas_perseveraciones', rotulo: 'Perseveraciones' },
          { variable: 'cartas_perseveraciones_diferidas', rotulo: 'Perseveraciones diferidas' },
          { variable: 'cartas_mantenimiento', rotulo: 'Errores de mantenimiento' },
          { variable: 'cartas_tiempo', rotulo: 'Tiempo' },
        ],
      },
    ],
  },
  {
    id: 'semanticas',
    numero: 7,
    nombre: 'Clasificaciones semánticas',
    tareas: [
      {
        nombre: null,
        puntuaciones: [
          { variable: 'semantica_abstractas', rotulo: 'Categorías abstractas' },
          { variable: 'semantica_total_categorias', rotulo: 'Total de categorías' },
          { variable: 'semantica_promedio_animales', rotulo: 'Promedio total de animales' },
          { variable: 'semantica_puntuacion_total', rotulo: 'Puntuación total' },
        ],
      },
    ],
  },
  {
    id: 'stroop-a',
    numero: 8,
    nombre: 'Efecto Stroop, forma A',
    tareas: [
      {
        nombre: null,
        puntuaciones: [
          { variable: 'stroopA_aciertos', rotulo: 'Aciertos' },
          { variable: 'stroopA_tiempo', rotulo: 'Tiempo' },
          { variable: 'stroopA_errores_stroop', rotulo: 'Errores Stroop' },
        ],
      },
    ],
  },
  {
    id: 'fluidez',
    numero: 9,
    nombre: 'Fluidez verbal',
    tareas: [
      {
        nombre: null,
        puntuaciones: [
          { variable: 'fluidez_perseveraciones', rotulo: 'Perseveraciones' },
          { variable: 'fluidez_aciertos', rotulo: 'Aciertos' },
        ],
      },
    ],
  },
  {
    id: 'juego',
    numero: 10,
    nombre: 'Juego de cartas',
    tareas: [
      {
        nombre: null,
        puntuaciones: [
          { variable: 'juego_puntuacion_total', rotulo: 'Puntuación total' },
          { variable: 'juego_riesgo_pct', rotulo: 'Porcentaje de cartas de riesgo' },
        ],
      },
    ],
  },
  {
    id: 'refranes',
    numero: 11,
    nombre: 'Selección de refranes',
    tareas: [
      {
        nombre: null,
        puntuaciones: [
          { variable: 'refranes_aciertos', rotulo: 'Aciertos' },
          { variable: 'refranes_tiempo', rotulo: 'Tiempo' },
        ],
      },
    ],
  },
  {
    id: 'hanoi',
    numero: 12,
    nombre: 'Torre de Hanoi',
    tareas: [
      {
        nombre: '3 discos',
        puntuaciones: [
          { variable: 'hanoi3_movimientos', rotulo: 'Movimientos' },
          { variable: 'hanoi3_tiempo', rotulo: 'Tiempo' },
        ],
      },
      {
        nombre: '4 discos',
        puntuaciones: [
          { variable: 'hanoi4_movimientos', rotulo: 'Movimientos' },
          { variable: 'hanoi4_tiempo', rotulo: 'Tiempo' },
        ],
      },
    ],
  },
  {
    id: 'metamemoria',
    numero: 13,
    nombre: 'Metamemoria',
    tareas: [
      {
        nombre: null,
        puntuaciones: [
          { variable: 'metamemoria_pos', rotulo: 'Errores positivos' },
          { variable: 'metamemoria_neg', rotulo: 'Errores negativos' },
        ],
      },
    ],
  },
  {
    id: 'visoespacial',
    numero: 14,
    nombre: 'Memoria de trabajo visoespacial',
    tareas: [
      {
        nombre: null,
        puntuaciones: [
          { variable: 'visoespacial_secuencia_maxima', rotulo: 'Secuencia máxima' },
          { variable: 'visoespacial_perseveraciones', rotulo: 'Perseveraciones' },
          { variable: 'visoespacial_errores_orden', rotulo: 'Errores de orden' },
        ],
      },
    ],
  },
  {
    id: 'stroop-b',
    numero: 15,
    nombre: 'Efecto Stroop, forma B',
    tareas: [
      {
        nombre: null,
        puntuaciones: [
          { variable: 'stroopB_aciertos', rotulo: 'Aciertos' },
          { variable: 'stroopB_tiempo', rotulo: 'Tiempo' },
          { variable: 'stroopB_errores_stroop', rotulo: 'Errores Stroop' },
        ],
      },
    ],
  },
]

/** Orden de las columnas en las dos hojas del perfil impreso. */
export const HOJAS_DEL_PERFIL = [
  { secciones: ['MT', 'FE'] },
  { secciones: ['PFA', 'OM'] },
] as const

const UBICACIONES = new Map(
  SUBPRUEBAS.flatMap((subprueba) =>
    subprueba.tareas.flatMap((tarea) =>
      tarea.puntuaciones.map(
        ({ variable, rotulo }) => [variable, { subprueba, tarea, rotulo }] as const,
      ),
    ),
  ),
)

/** Dónde se registra una puntuación y cómo se llama ahí. */
export function ubicar(variable: Variable) {
  const ubicacion = UBICACIONES.get(variable)
  if (!ubicacion) throw new Error(`Falta ${variable} en las hojas de registro`)
  return ubicacion
}

/** «Resta consecutiva, A: 40 − 3» */
export function nombrarTarea(variable: Variable): string {
  const { subprueba, tarea } = ubicar(variable)
  return tarea.nombre ? `${subprueba.nombre}, ${tarea.nombre}` : subprueba.nombre
}

/** «Resta consecutiva, A: 40 − 3. Aciertos» */
export function nombrarPuntuacion(variable: Variable): string {
  return `${nombrarTarea(variable)}. ${ubicar(variable).rotulo}`
}
