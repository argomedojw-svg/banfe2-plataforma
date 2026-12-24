import type { Fuente } from '../tipos'
import type { Tarjetas } from './tipos'

const tablaA = (seccion: string): Fuente => ({ obra: 'manual', capitulo: 'A', seccion })
const MUESTRA: Fuente = { obra: 'manual', capitulo: 3, seccion: 'Características de la muestra' }

export const TARJETAS_DE_EDAD = {
  'ordenamiento.edad': {
    frente: '¿A quién no se le aplica?',
    reves: 'A los 6 y 7 años.',
    cita: 'ordenamiento.a-quien',
    pantalla: 'quien',
  },
  'ordenamiento.dos-listas': {
    frente: '¿A quién le aplicas solo las listas 1 y 2?',
    reves: 'A los 8 y 9 años, y de los 31 a los 55 con escolaridad de 4 a 9.',
    cita: 'ordenamiento.a-quien',
    pantalla: 'quien',
  },
  'resta.edad': {
    frente: '¿Desde qué edad se aplica cada tarea?',
    reves: 'La A, 40 − 3, desde los 8 años. La B, 100 − 7, desde los 10.',
    cita: 'resta.tareas',
    pantalla: 'quien',
  },
  'suma.edad': {
    frente: '¿Desde qué edad se aplica?',
    reves: 'Desde los 8 años.',
    cita: 'suma.edad',
    pantalla: 'quien',
  },
  'semanticas.edad': {
    frente: '¿Qué cambia a los 6 y 7 años?',
    reves: 'Se aplica igual, pero el total de abstractas no se suma en el área prefrontal anterior.',
    cita: 'semanticas.edad',
    pantalla: 'quien',
  },
  'stroop-a.edad': {
    frente: '¿A quién no se le aplica?',
    reves: 'A los 6 y 7 años.',
    cita: 'stroop-a.edad',
    pantalla: 'quien',
  },
  'fluidez.edad': {
    frente: '¿Hasta qué edad valen «hacer la tarea» o «comiendo»?',
    reves: 'De los 6 a los 9 años. Desde los 10, el manual no lo indica.',
    cita: 'fluidez.contexto',
    pantalla: 'calificacion',
  },
  'refranes.edad': {
    frente: '¿Desde qué edad se aplica?',
    reves: 'Desde los 10 años.',
    cita: 'refranes.edad',
    nota: 'Es la que empieza más tarde: a los 8 y 9 años es la única que falta.',
    pantalla: 'quien',
  },
  'hanoi.edad': {
    frente: '¿Desde qué edad se aplica cada torre?',
    reves: 'La de tres discos, desde los 6 años. La de cuatro, desde los 10.',
    cita: 'hanoi.edad',
    pantalla: 'quien',
  },
  'visoespacial.edad': {
    frente: '¿Qué puntuación se suma a los 6 y 7 años?',
    reves: 'Solo la secuencia máxima. Los errores y las perseveraciones no tienen código a esa edad.',
    fuente: tablaA('tabla A-1'),
    pantalla: 'quien',
  },
  'stroop-b.edad': {
    frente: '¿A quién no se le aplica?',
    reves: 'A los 6 y 7 años.',
    cita: 'stroop-b.edad',
    pantalla: 'quien',
  },
  'general.seis-siete': {
    frente: '¿Qué seis subpruebas no se aplican a los 6 y 7 años?',
    reves: 'Ordenamiento alfabético, Resta, Suma, Stroop A, Refranes y Stroop B. Quedan nueve.',
    fuente: tablaA('tabla A-1'),
    nota: 'Todas piden leer, contar o conocer el alfabeto.',
    pantalla: 'a-quien',
  },
  'general.ocho-nueve': {
    frente: 'A los 8 y 9 años se aplican 14. ¿Cuáles tres se recortan?',
    reves: 'Ordenamiento, a las listas 1 y 2. Resta, a 40 − 3. Hanoi, a tres discos.',
    fuente: tablaA('tabla A-2'),
    pantalla: 'a-quien',
  },
  'general.las-quince': {
    frente: '¿Desde qué edad se aplican las 15 subpruebas?',
    reves: 'Desde los 10 años.',
    fuente: tablaA('tablas A-3 a A-9'),
    pantalla: 'a-quien',
  },
  'general.escolaridad': {
    frente: '¿Desde qué edad hace falta la escolaridad para elegir las tablas?',
    reves:
      'Desde los 16 años. De los 16 a los 55 hay dos grupos: de 4 a 9 años de escolaridad y de 10 a 24.',
    cita: 'teoria.escolaridad',
    pantalla: 'grupos',
  },
  'general.sin-normas': {
    frente: '¿A quién dejan fuera las normas?',
    reves:
      'A menores de 6 y mayores de 80 años. Desde los 16, a quien tiene menos de 4 años de escolaridad o más de 24; desde los 56, a quien tiene menos de 10.',
    fuente: MUESTRA,
    pantalla: 'grupos',
  },
} as const satisfies Tarjetas
