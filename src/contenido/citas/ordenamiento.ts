import type { Cita, Fuente } from '../tipos'

const cap4 = (parte: string): Fuente => ({
  obra: 'manual',
  capitulo: 4,
  seccion: 'Ordenamiento alfabético de palabras',
  parte,
})
const cap2: Fuente = {
  obra: 'manual',
  capitulo: 2,
  seccion: 'Descripción de las pruebas',
  parte: 'Ordenamiento alfabético de palabras',
}

export const CITAS_DE_ORDENAMIENTO = {
  'ordenamiento.objetivo': {
    texto:
      'evaluar la capacidad para mantener información en la memoria de trabajo y para manipularla de forma mental.',
    fuente: cap4('Objetivo'),
  },
  'ordenamiento.administrador': {
    texto:
      'Ha sido utilizada en pacientes con daño frontal para evaluar la capacidad de uno de los componentes del sistema de MT: el administrador central.',
    fuente: cap2,
  },
  'ordenamiento.mas-que-retener': {
    texto:
      'Además de mantener en la MT una cantidad de material verbal para después reproducirlo, se debe ordenar activamente esta información.',
    fuente: cap2,
  },
  'ordenamiento.material': {
    texto: 'protocolo y lápiz.',
    fuente: cap4('Material'),
  },
  'ordenamiento.sin-limite': {
    texto: 'no hay tiempo límite.',
    fuente: cap4('Tiempo de aplicación'),
  },
  'ordenamiento.listas': {
    texto:
      'la prueba consiste en tres listas de palabras bisilábicas La primera contiene palabras que comienzan con una vocal; la segunda, con una consonante, y la última, con vocales y consonantes.',
    fuente: cap4('Instrucciones'),
  },
  'ordenamiento.consigna': {
    texto:
      'Le voy a decir una serie de palabras, cada una de ellas empieza con una vocal (o consonante); después de que escuche las palabras, usted tiene que reproducirlas (decirlas) en orden alfabético.',
    fuente: cap4('Instrucciones'),
  },
  'ordenamiento.cinco-ensayos': {
    texto: 'Se tienen hasta cinco ensayos para reproducir correctamente cada lista de palabras.',
    fuente: cap4('Instrucciones'),
  },
  'ordenamiento.mismo-orden': {
    texto: 'En cada uno de estos ensayos se lee la lista de palabras en el mismo orden.',
    fuente: cap4('Instrucciones'),
  },
  'ordenamiento.todas': {
    texto:
      'Se aplican las tres listas de palabras aunque alguna de ellas no haya sido ordenada correctamente en los cinco ensayos.',
    fuente: cap4('Instrucciones'),
  },
  'ordenamiento.a-quien': {
    texto:
      'La prueba no se aplica a niños de 6-7 años. Aplicar únicamente las dos primeras listas a los niños de 8-9 años y a los adultos de 31-55 años, con 4-9 años de escolaridad.',
    fuente: cap4('Instrucciones'),
  },
  'ordenamiento.registro': {
    texto:
      'en el protocolo se anota el orden en que la persona menciona cada una de las palabras, aun si éstas son intrusiones o perseveraciones.',
    fuente: cap4('Registro'),
  },
  'ordenamiento.ensayo': {
    texto:
      'Si en estos cinco ensayos no se ha ordenado correctamente la lista, se anota un cero en el número de ensayo.',
    fuente: cap4('Calificación'),
  },
  'ordenamiento.perseveraciones': {
    texto:
      'Las perseveraciones son palabras que la persona repite más de una vez en un ensayo. Si hay una intrusión en alguno de los ensayos y ésta se repite en los subsiguientes ensayos, se consideran las siguientes como perseveraciones.',
    fuente: cap4('Calificación'),
  },
  'ordenamiento.intrusiones': {
    texto:
      'Las intrusiones son palabras que la persona menciona, pero que no se encuentran en la lista.',
    fuente: cap4('Calificación'),
  },
  'ordenamiento.orden': {
    texto:
      'Reproducir palabras cuya vocal o consonante de inicio no corresponde a la secuencia del alfabeto. Estos errores se califican sobre las palabras aportadas y no las omitidas.',
    fuente: cap4('Calificación'),
  },
  'ordenamiento.en-blanco': {
    texto:
      'En caso de que la persona no recuerde ninguna palabra en el primer ensayo y pida que se le repitan, las respuestas se anotarán en el ensayo siguiente.',
    fuente: cap4('Calificación'),
  },
  'ordenamiento.ejemplo': {
    texto:
      'la calificación del número de ensayo es 4, no hay perseveraciones, hay una intrusión (la palabra Dedo no se encuentra en la lista) y dos errores de orden (en el ensayo 2, la palabra Bata no seguiría después de Carro, por lo que Bata se considera un error de orden, pero Dedo sí iría después de Bata, aunque hay una omisión de letra). En el ensayo 3, Edad no seguiría después de Feo, por lo que Edad es un error de orden.',
    fuente: cap4('Calificación'),
  },
} as const satisfies Record<`ordenamiento.${string}`, Cita>
