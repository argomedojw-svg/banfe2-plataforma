import type { Cita, Fuente } from '../tipos'

const manual = (capitulo: 1 | 2 | 3 | 4, seccion: string, parte?: string): Fuente => ({
  obra: 'manual',
  capitulo,
  seccion,
  ...(parte && { parte }),
})

const apertura = manual(1, 'Conceptos generales')
const introduccion = manual(1, 'Introducción')
const neuroanatomia = manual(1, 'Neuroanatomía funcional de los lóbulos frontales')
const neurodesarrollo = manual(1, 'Neurodesarrollo de la corteza prefrontal')
const evaluacion = manual(1, 'Evaluación neuropsicológica de las funciones ejecutivas')
const complejidad = manual(1, 'Complejidad vs precisión neuropsicológica')
const mapa = manual(2, 'Mapa conceptual')
const confiabilidad = manual(3, 'Confiabilidad y validez')

export const CITAS_DE_TEORIA = {
  'teoria.dos-rangos': {
    texto:
      'Se agregaron las normas y perfiles para dos rangos de edad, de 56 a 65 años y de 66 a 80 años, con 10 o más años de escolaridad.',
    fuente: apertura,
  },
  'teoria.centro-ejecutivo': {
    texto:
      'se considera que los lóbulos frontales representan el "centro ejecutivo del cerebro" (Goldberg, 2001).',
    fuente: introduccion,
  },
  'teoria.sistema': {
    texto:
      'estas estructuras representan un sistema de planeación, regulación y control de los procesos psicológicos (Luria, 1986)',
    fuente: introduccion,
  },
  'teoria.consecuencias': {
    texto:
      'El daño o la afectación funcional de los lóbulos frontales tienen consecuencias muy heterogéneas e importantes en las conductas más complejas del humano',
    fuente: introduccion,
  },
  'teoria.situacion': {
    texto:
      'Los lóbulos frontales son las estructuras más anteriores de la corteza cerebral, se sitúan delante de la cisura central y encima de la cisura lateral.',
    fuente: neuroanatomia,
  },
  'teoria.traumatismo': {
    texto:
      'la región que con más frecuencia se daña como consecuencia de traumatismo cráneoencefálico son los lóbulos frontales (Kertesz, 1994)',
    fuente: evaluacion,
  },
  'teoria.no-unitaria': {
    texto:
      'no existe una función ejecutiva unitaria, existen diferentes procesos que convergen en un concepto general de funciones ejecutivas (Stuss & Alexander, 2000).',
    fuente: introduccion,
  },
  'teoria.funciones-ejecutivas': {
    texto:
      'Las funciones ejecutivas (FE) se definen como una serie de capacidades que permiten controlar, regular y planear la conducta y los procesos cognitivos; a través de ellas los seres humanos pueden desarrollar actividades independientes, propositivas y productivas (Lezak, 1995).',
    fuente: introduccion,
  },
  'teoria.metacognicion': {
    texto:
      'La metacognición es definida como la capacidad para monitorear y controlar los propios procesos cognoscitivos (Shimamura, 2000)',
    fuente: introduccion,
  },
  'teoria.tres-regiones': {
    texto: 'Se dividen en tres grandes regiones: orbital, medial y dorsolateral',
    fuente: neuroanatomia,
  },
  'teoria.dorsolateral': {
    texto:
      'La región dorsolateral de la CPF se denomina corteza prefrontal dorsolateral (CPFDL) y se divide funcionalmente en dos porciones: dorsolateral y anterior',
    fuente: manual(1, 'Corteza prefrontal dorsolateral'),
  },
  'teoria.orbital': {
    texto:
      'Su función principal es el procesamiento y regulación de emociones y estados afectivos, así como la regulación y el control de la conducta (Damasio, 1998).',
    fuente: manual(1, 'Corteza orbitofrontal'),
  },
  'teoria.medial': {
    texto:
      'La corteza frontomedial (CFM) participa activamente en los procesos de inhibición, en la detección y solución de conflictos, así como también en la regulación y esfuerzo atencional (Badgaiyan & Posner, 1997).',
    fuente: manual(1, 'Corteza frontomedial'),
  },
  'teoria.hemisferios': {
    texto:
      'A pesar de que la mayoría de las diferencias hemisféricas citadas se relacionan principalmente con la CPFDL, algunas de ellas dependen de otras regiones de la CPF o incluso de toda la CPF en su conjunto.',
    fuente: manual(1, 'Diferencias hemisféricas'),
  },
  'teoria.ultima': {
    texto:
      'la corteza prefrontal, junto con la región supralímbica, son las últimas áreas en completar su desarrollo (Lenroot & Giedd, 2006).',
    fuente: neurodesarrollo,
  },
  'teoria.ambiente': {
    texto:
      'El desarrollo de las funciones ejecutivas depende tanto de la maduración a través de procesos biológicos como de la cantidad y calidad de las experiencias de aprendizaje que proporciona el medio ambiente',
    fuente: neurodesarrollo,
  },
  'teoria.dano-temprano': {
    texto:
      'una de sus características es que puede no ser claramente evidenciado en los primeros años de vida (Malkova et al., 2000)',
    fuente: evaluacion,
  },
  'teoria.desde-seis': {
    texto:
      'A partir de los 6-7 años de edad, se puede utilizar la mayoría de las pruebas frontales que se usan con los adultos (Wright et al., 2003)',
    fuente: manual(1, 'Sensibilidad al desarrollo'),
  },
  'teoria.area-principal': {
    texto: 'el concepto "área principal" no significa área exclusiva.',
    fuente: complejidad,
  },
  'teoria.complejidad': {
    texto:
      'a medida que una prueba es más compleja, más áreas de la CPF y del cerebro se necesitan para realizarla, y viceversa (Stuss & Alexander, 2000).',
    fuente: complejidad,
  },
  'teoria.criterio': {
    texto:
      'Las pruebas que integran la batería se seleccionaron y dividieron principalmente con base en el criterio anátomo-funcional',
    fuente: manual(2, 'Estructura'),
  },
  'teoria.cualitativo': {
    texto:
      'La aplicación de la prueba se basa en un análisis cuantitativo y cualitativo de los aciertos y de los errores.',
    fuente: mapa,
  },
  'teoria.sistema-funcional': {
    texto:
      'las funciones psíquicas superiores sólo pueden existir gracias a la interacción de estructuras altamente diferenciadas, cada una de las cuales hace un aporte específico propio al todo dinámico y participa en el funcionamiento del sistema cumpliendo funciones propias.',
    fuente: mapa,
  },
  'teoria.eslabon': {
    texto:
      'El daño en algún eslabón del sistema funcional ocasiona un tipo muy específico de trastorno en estos procesos conductuales complejos.',
    fuente: mapa,
  },
  'teoria.acuerdo': {
    texto: 'La concordancia entre aplicadores es de .80.',
    fuente: confiabilidad,
  },
  'teoria.generalizacion': {
    texto:
      'Debido a que las pruebas incluidas en esta batería son utilizadas ampliamente por la comunidad mundial, se garantiza la generalización y comparación de resultados entre diversos grupos de investigación.',
    fuente: confiabilidad,
  },
  'teoria.escolaridad': {
    texto:
      'Debido a la importancia que tiene el nivel escolar en la evaluación neuropsicológica, se estratificó la muestra de adultos de acuerdo con dos niveles de escolaridad: de 4 a 9 años y de 10 a 24 años.',
    fuente: manual(3, 'Características de la muestra'),
  },
  'teoria.otros-procesos': {
    texto: 'Las disfunciones ejecutivas pueden afectar los procesos de atención, memoria y lenguaje.',
    fuente: manual(3, 'Funciones ejecutivas y otros procesos cognitivos'),
  },
  'teoria.no-aplicables': {
    texto:
      'Hay tareas que no son aplicables a personas que pertenecen a cierto rango de edad o de escolaridad; estas tareas se distinguen porque tienen un asterisco (*) que indica el criterio de aplicación.',
    fuente: manual(4, 'Criterios de aplicación'),
  },
  'teoria.999': {
    texto:
      'deberá escribirse 999 en la sección de calificación, esto indicará la exclusión de la tarea en cuestión.',
    fuente: manual(4, 'Criterios de aplicación'),
  },
  'teoria.suma': {
    texto:
      'Para obtener el total de la batería se suman las puntuaciones de estas tres áreas',
    fuente: manual(4, 'Caso de estudio', 'Calificación'),
  },
  'teoria.normalizadas': {
    texto:
      'Las puntuaciones normalizadas tienen una media de 100 y una desviación estándar de 15.',
    fuente: manual(4, 'Cálculo de puntuaciones normalizadas'),
  },
  'teoria.perfil': {
    texto:
      'Este perfil señala las habilidades e inhabilidades presentes en cada una de las áreas cognitivas evaluadas.',
    fuente: manual(4, 'Perfil general de ejecución'),
  },
} as const satisfies Record<string, Cita>
