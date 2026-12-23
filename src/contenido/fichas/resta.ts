import type { Ficha, Fuente } from '../tipos'

const cap4 = (parte: string): Fuente => ({
  obra: 'manual',
  capitulo: 4,
  seccion: 'Resta consecutiva',
  parte,
})

export const FICHA_DE_RESTA: Ficha = {
  subprueba: 'resta',
  pantallas: [
    {
      id: 'mide',
      titulo: 'Qué mide',
      parte: 'teoria',
      bloques: [
        { tipo: 'cita', cita: 'resta.objetivo' },
        { tipo: 'areas' },
        {
          tipo: 'analogia',
          texto:
            'Es como bajar una escalera a oscuras, de tres en tres peldaños y diciendo en voz alta en cuál estás. Cada paso depende de no olvidar el anterior.',
          limite:
            'En la escalera, un paso mal contado descuadra todo lo que sigue. Aquí no: cada respuesta se compara con la anterior, y se puede volver a acertar enseguida.',
        },
      ],
      detalle: {
        titulo: 'Lo que dice el capítulo 2',
        bloques: [
          { tipo: 'cita', cita: 'resta.inversa' },
          {
            tipo: 'nota',
            texto:
              '«MT» es la memoria de trabajo. «Intra y entre decenas»: de 37 a 34 sigues en la misma decena; de 31 a 28 cambias de decena, y hay que cuidar dos cosas a la vez.',
          },
          { tipo: 'cita', cita: 'resta.areas' },
        ],
      },
    },
    {
      id: 'quien',
      titulo: 'A quién y cuánto tiempo',
      parte: 'teoria',
      bloques: [
        {
          tipo: 'datos',
          filas: [
            ['Tarea A: 40 − 3', 'desde los 8 años; máximo, 13 aciertos'],
            ['Tarea B: 100 − 7', 'desde los 10 años; máximo, 14 aciertos'],
            ['Tiempo límite', '5 minutos para cada una'],
          ],
          fuente: cap4('Tiempo de aplicación, Puntuación máxima e Instrucciones'),
        },
      ],
      detalle: {
        titulo: 'El texto del manual',
        bloques: [
          { tipo: 'cita', cita: 'resta.tareas' },
          { tipo: 'cita', cita: 'resta.limite' },
          { tipo: 'cita', cita: 'resta.hasta' },
          { tipo: 'silencio', silencio: 'resta.suspendida' },
        ],
      },
    },
    {
      id: 'mesa',
      titulo: 'La mesa',
      parte: 'consigna',
      bloques: [
        { tipo: 'cita', cita: 'resta.material' },
        {
          tipo: 'figura',
          figura: 'resta-hoja',
          pie: 'La hoja trae impresas las respuestas correctas. Por eso no debe quedar a la vista.',
          fuente: { obra: 'protocolo', seccion: 'subprueba 4' },
        },
        { tipo: 'silencio', silencio: 'resta.mesa' },
      ],
    },
    {
      id: 'consigna',
      titulo: 'La consigna',
      parte: 'consigna',
      bloques: [
        {
          tipo: 'consigna',
          cuando: 'En la tarea A y, con lo que va entre paréntesis, en la B',
          cita: 'resta.consigna',
        },
        { tipo: 'cita', cita: 'resta.dedos' },
      ],
      detalle: {
        titulo: 'Lo que hay que resolver por cuenta propia',
        bloques: [
          { tipo: 'silencio', silencio: 'resta.dedos' },
          { tipo: 'silencio', silencio: 'resta.pregunta' },
          { tipo: 'silencio', silencio: 'resta.parar' },
        ],
      },
    },
    {
      id: 'registro',
      titulo: 'Qué se anota',
      parte: 'calificacion',
      bloques: [
        { tipo: 'cita', cita: 'resta.registro' },
        { tipo: 'cita', cita: 'resta.inicio' },
        { tipo: 'cita', cita: 'resta.tiempo' },
        { tipo: 'silencio', silencio: 'resta.se-corrige' },
      ],
    },
    {
      id: 'calificacion',
      titulo: 'Cómo se califica',
      parte: 'calificacion',
      bloques: [
        {
          tipo: 'figura',
          figura: 'resta-ejemplo',
          pie: 'El ejemplo del manual: 12 aciertos y 2 errores. Debajo de cada número, cuánto bajó desde el anterior.',
          fuente: cap4('Registro y Calificación'),
        },
        { tipo: 'cita', cita: 'resta.errores' },
        { tipo: 'cita', cita: 'resta.ejemplo' },
        {
          tipo: 'nota',
          texto:
            'No mires si el número es el de la hoja. Mira cuánto bajó: si bajó 7, es un acierto, venga de donde venga.',
        },
      ],
      detalle: {
        titulo: 'Los códigos por grupo',
        bloques: [
          { tipo: 'codigos', variables: ['resta40_tiempo', 'resta100_tiempo'] },
          {
            tipo: 'resumen',
            texto:
              'Los aciertos no pasan por la tabla A: se suman tal cual al área dorsolateral. Los errores se anotan, pero no van a la hoja de resumen.',
            fuente: { obra: 'protocolo', seccion: 'hoja de resumen' },
          },
        ],
      },
    },
    {
      id: 'errores',
      titulo: 'Dónde es fácil fallar',
      parte: 'calificacion',
      bloques: [
        {
          tipo: 'reglas',
          reglas: [
            'resta.anterior',
            'resta.registro',
            'resta.vacias',
            'resta.inicio',
            'resta.tareas',
            'resta.dedos',
            'resta.limite',
            'resta.tiempo',
          ],
        },
      ],
    },
    {
      id: 'ejemplo',
      titulo: 'Ejemplo resuelto',
      parte: 'calificacion',
      bloques: [{ tipo: 'ejemplo', caso: 'joaquin' }],
    },
  ],
}
