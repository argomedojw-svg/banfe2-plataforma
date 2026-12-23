import type { Silencio } from '../tipos'

/** Lo que falta en los capítulos 1 a 4 y vale para toda la batería. */
export const SILENCIOS_GENERALES = {
  'general.codificacion': {
    situacion: 'Qué subprueba mide el «control de codificación» que aparece en la tabla 2-1.',
    aqui: 'Se deja en el mapa, sin subprueba.',
    nota: 'Quizá sea la estrategia de memoria que pide Metamemoria, que el capítulo 2 llama «control metacognitivo». Es una conjetura: el manual no une los dos nombres, y la tabla los pone en niveles distintos.',
  },
  'general.pais': {
    situacion: 'De qué país o ciudad son las 450 personas de la muestra.',
    aqui: 'Se habla de normas mexicanas, y de que usarlas en Perú exige cautela.',
    nota: 'Se deduce, no está impreso: la prueba la estandarizó un equipo de la UNAM y la publicó una editorial de Ciudad de México. En un informe escribe «normas del manual de la BANFE-2, sin muestra peruana declarada».',
  },
  'general.por-grupo': {
    situacion: 'Cuántas personas hay en cada uno de los once grupos normativos.',
    aqui: 'Se dice qué grupo se usó, sin estimar su tamaño.',
    nota: 'Si fueran iguales serían unas 41 por grupo, y nada dice que lo sean. Con grupos pequeños la media y la desviación bailan más: otro motivo para no leer un 84 y un 86 como cosas distintas.',
  },
  'general.acuerdo': {
    situacion: 'Qué coeficiente es el .80, en qué subpruebas se calculó y con cuántos protocolos.',
    aqui: 'Se cita tal cual, sin llamarlo «confiabilidad de la prueba».',
    nota: 'Un porcentaje de acuerdo, una correlación y un índice que descuenta el azar no se leen igual. Sin saber cuál es, .80 solo permite decir que quienes calificaron se parecieron bastante.',
  },
  'general.clasificacion': {
    situacion: 'Cuántas personas había en esos estudios y cuántas sanas salieron mal clasificadas.',
    aqui: 'Se cita el porcentaje junto al grupo del que habla, y nada más.',
    nota: 'Un porcentaje de acierto global puede esconder un fallo grande en uno de los dos grupos. Sin esos datos no lo conviertas en la probabilidad de que alguien tenga demencia, ni en la de que no la tenga.',
  },
  'general.error': {
    situacion: 'Cuál es el error estándar de medida o el margen de cada puntuación.',
    aqui: 'No se calcula ningún intervalo.',
    nota: 'No lo saques del .80: mide el acuerdo entre quienes califican, no lo estable que es la puntuación. Escribe el número y el nivel, y di que el manual no informa de su margen de error.',
  },
  'general.repeticion': {
    situacion: 'Cuánto cambia una puntuación al repetir la prueba meses después.',
    aqui: 'Al comparar dos evaluaciones se avisa de que el cambio puede venir de la práctica o del error de medida.',
    nota: 'Quien ya resolvió la torre o descubrió qué cartas castigan llega con ventaja la segunda vez. Que suba no prueba que haya mejorado, y que baje un poco tampoco prueba lo contrario.',
  },
  'general.falta': {
    situacion: 'Cómo se suma un área cuando a una de sus subpruebas le pusiste 999.',
    aqui: 'El área queda incompleta, y con ella el total: ninguno de los dos se normaliza.',
    nota: 'Poner un cero inventa un fallo. Completar la suma con las demás inventa una regla. Informa de las áreas que sí están completas, describe lo observado en las otras y explica por qué falta la tarea.',
  },
  'general.sesiones': {
    situacion: 'Si se puede hacer una pausa, repartir la batería en dos sesiones o cambiar el orden.',
    aqui: 'Las subpruebas van en el orden del protocolo. Una evaluación se puede dejar abierta y seguir después.',
    nota: 'Descansa entre subpruebas, nunca dentro de una. No partas en dos sesiones por comodidad: el cansancio cambia, pero el ánimo y el sueño también. Si no hay más remedio, anota dónde cortaste y por qué.',
  },
  'general.medio': {
    situacion: 'Hacia dónde se redondea un 0.5 exacto.',
    aqui: 'Se te pregunta, y la decisión vale para toda la evaluación.',
    nota: 'Elige el criterio antes de calificar y no lo cambies según convenga: subir ayuda en los aciertos y perjudica en los tiempos. Déjalo escrito en el informe.',
  },
} as const satisfies Record<string, Silencio>
