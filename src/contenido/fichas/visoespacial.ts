import type { Ficha, Fuente } from '../tipos'

const cap4 = (parte: string): Fuente => ({
  obra: 'manual',
  capitulo: 4,
  seccion: 'Memoria de trabajo visoespacial',
  parte,
})

export const FICHA_DE_VISOESPACIAL: Ficha = {
  subprueba: 'visoespacial',
  pantallas: [
    {
      id: 'mide',
      titulo: 'Qué mide',
      parte: 'teoria',
      bloques: [
        { tipo: 'cita', cita: 'visoespacial.objetivo' },
        { tipo: 'areas' },
        {
          tipo: 'analogia',
          texto:
            'Es como ver a alguien marcar un número en un teclado y repetirlo después. No basta con saber qué teclas tocó: importa en qué orden.',
          limite:
            'Un número de teléfono lo puedes repetir en voz baja mientras lo marcas. Aquí se pide no hablar y se señalan dibujos: hay que retener qué y dónde.',
        },
      ],
      detalle: {
        titulo: 'Lo que dice el capítulo 2',
        bloques: [
          { tipo: 'cita', cita: 'visoespacial.que-evalua' },
          { tipo: 'cita', cita: 'visoespacial.corsi' },
          {
            tipo: 'nota',
            texto:
              'Se parece a Señalamiento autodirigido, con la misma lámina, pero es lo contrario: allí el orden lo inventa la persona; aquí lo pone el evaluador y ella lo reproduce.',
          },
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
            ['Tiempo límite', 'no hay'],
            ['Puntuación máxima', '4 puntos'],
            ['Niveles', '4, con 4, 5, 6 y 7 figuras'],
          ],
          fuente: cap4('Tiempo de aplicación, Puntuación máxima e Instrucciones'),
        },
        {
          tipo: 'resumen',
          texto:
            'Se aplica a todas las edades. A los 6 y 7 años solo se suma la secuencia máxima; desde los 8, también las perseveraciones y los errores de orden.',
          fuente: { obra: 'manual', capitulo: 'A', seccion: 'tablas A-1 y A-2' },
        },
      ],
      detalle: {
        titulo: 'Cuántas figuras: el manual se contradice',
        bloques: [
          {
            tipo: 'contradiccion',
            lecturas: [
              {
                texto: 'El evaluador señala «de 4 a 9» figuras.',
                fuente: {
                  obra: 'manual',
                  capitulo: 2,
                  seccion: 'Descripción de las pruebas',
                  parte: 'Memoria de trabajo visoespacial',
                },
              },
              {
                texto: 'Son cuatro listas, «de cuatro a siete elementos».',
                fuente: cap4('Instrucciones'),
              },
            ],
            manda: 'el capítulo 4, que coincide con las cuatro secuencias del protocolo.',
          },
          { tipo: 'cita', cita: 'visoespacial.cuatro-a-nueve' },
          { tipo: 'cita', cita: 'visoespacial.sin-limite' },
        ],
      },
    },
    {
      id: 'mesa',
      titulo: 'La mesa',
      parte: 'consigna',
      bloques: [
        { tipo: 'cita', cita: 'visoespacial.material' },
        {
          tipo: 'contradiccion',
          lecturas: [
            { texto: 'El material es la lámina 1.', fuente: cap4('Material') },
            { texto: '«Se utiliza la lámina 3».', fuente: cap4('Instrucciones') },
          ],
          manda:
            'la lámina 1. Las secuencias del protocolo piden una casa, un pantalón o un martillo, y la lámina 3 solo tiene animales.',
        },
        {
          tipo: 'figura',
          figura: 'lamina-1',
          pie: 'Lámina 1, la misma de Señalamiento autodirigido.',
          fuente: { obra: 'láminas', seccion: 'lámina 1' },
        },
        { tipo: 'silencio', silencio: 'visoespacial.mesa' },
      ],
    },
    {
      id: 'consigna',
      titulo: 'La consigna',
      parte: 'consigna',
      bloques: [
        {
          tipo: 'consigna',
          cuando: 'Con la lámina 1 delante',
          cita: 'visoespacial.consigna',
        },
        { tipo: 'cita', cita: 'visoespacial.segundo-ensayo' },
        { tipo: 'cita', cita: 'visoespacial.termina' },
      ],
      detalle: {
        titulo: 'Las cuatro secuencias, y lo que el manual calla',
        bloques: [
          {
            tipo: 'figura',
            figura: 'secuencias',
            pie: 'Lo que señala el evaluador en cada nivel.',
            fuente: { obra: 'protocolo', seccion: 'página de Memoria de trabajo visoespacial' },
          },
          { tipo: 'silencio', silencio: 'visoespacial.ritmo' },
          { tipo: 'silencio', silencio: 'visoespacial.segunda-vez' },
        ],
      },
    },
    {
      id: 'registro',
      titulo: 'Qué se anota',
      parte: 'calificacion',
      bloques: [
        { tipo: 'cita', cita: 'visoespacial.registro' },
        {
          tipo: 'figura',
          figura: 'visoespacial-ejemplo',
          pie: 'Ejemplo simulado, nivel 1: cambió dos figuras de lugar y acertó en el segundo ensayo.',
          fuente: cap4('Registro'),
        },
        {
          tipo: 'nota',
          texto:
            'Apréndete antes en qué fila está cada figura: así sigues su dedo y bajas la vista solo para escribir. Si dudas de una, no preguntes: anótala y sigue.',
        },
      ],
    },
    {
      id: 'calificacion',
      titulo: 'Cómo se califica',
      parte: 'calificacion',
      bloques: [
        {
          tipo: 'datos',
          filas: [
            ['Error de orden', 'su número no es el impreso'],
            ['Sustitución', 'la figura no está en la secuencia'],
            ['Perseveración', 'la repite en el mismo ensayo'],
            ['Secuencia máxima', 'el nivel más alto sin fallos, de 0 a 4'],
          ],
          fuente: cap4('Calificación'),
        },
        {
          tipo: 'analogia',
          texto:
            'La secuencia máxima es como el salto de altura: cuenta el listón más alto que pasó, no a cuál lo intentó ni cuántas veces lo tiró.',
          limite:
            'En el salto, los intentos fallidos no se suman. Aquí sí: los errores de todos los ensayos van aparte y también se codifican.',
        },
      ],
      detalle: {
        titulo: 'Los casos dudosos, y los códigos por grupo',
        bloques: [
          { tipo: 'cita', cita: 'visoespacial.maxima' },
          { tipo: 'cita', cita: 'visoespacial.totales' },
          { tipo: 'silencio', silencio: 'visoespacial.omitida' },
          { tipo: 'silencio', silencio: 'visoespacial.corrige' },
          {
            tipo: 'codigos',
            variables: ['visoespacial_perseveraciones', 'visoespacial_errores_orden'],
          },
          {
            tipo: 'resumen',
            texto: 'La secuencia máxima no pasa por la tabla A: se suma tal cual. Las sustituciones se anotan, pero no van a la hoja de resumen.',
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
            'visoespacial.material',
            'visoespacial.segundo-ensayo',
            'visoespacial.termina',
            'visoespacial.orden',
            'visoespacial.sustitucion',
            'visoespacial.perseveracion',
            'visoespacial.maxima',
            'visoespacial.totales',
            'visoespacial.consigna',
          ],
        },
      ],
    },
    {
      id: 'ejemplo',
      titulo: 'Ejemplo resuelto',
      parte: 'calificacion',
      bloques: [{ tipo: 'ejemplo', caso: 'emilia' }],
    },
  ],
}
