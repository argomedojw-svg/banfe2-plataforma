import type { Ficha, Fuente } from '../tipos'

const cap4 = (parte: string): Fuente => ({
  obra: 'manual',
  capitulo: 4,
  seccion: 'Señalamiento autodirigido',
  parte,
})

export const FICHA_DE_SENALAMIENTO: Ficha = {
  subprueba: 'senalamiento',
  pantallas: [
    {
      id: 'mide',
      titulo: 'Qué mide',
      parte: 'teoria',
      bloques: [
        { tipo: 'cita', cita: 'senalamiento.objetivo' },
        { tipo: 'areas' },
        {
          tipo: 'analogia',
          texto:
            'Es como hacer la compra sin lista ni carrito a la vista: tienes que llevar en la cabeza qué tomaste ya, para no llevarlo dos veces ni olvidar nada.',
          limite:
            'En la tienda puedes volver a mirar el carrito. Aquí la lámina queda igual después de cada señalamiento: no hay nada que consultar.',
        },
      ],
      detalle: {
        titulo: 'Lo que dice el capítulo 2',
        bloques: [
          { tipo: 'cita', cita: 'senalamiento.estrategia' },
          { tipo: 'cita', cita: 'senalamiento.supraspan' },
          {
            tipo: 'nota',
            texto:
              '«Supraspan» quiere decir más elementos de los que se pueden retener de una vez. Con 25 figuras no basta con tener buena memoria: hace falta un plan, como ir por filas alternas.',
          },
          { tipo: 'cita', cita: 'senalamiento.areas' },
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
            ['Tiempo límite', '5 minutos, con cualquier edad'],
            ['Puntuación máxima', '25 aciertos'],
          ],
          fuente: cap4('Tiempo de aplicación y Puntuación máxima'),
        },
        {
          tipo: 'resumen',
          texto: 'Se aplica a todas las edades: está en los once grupos normativos, de 6 a 80 años.',
          fuente: { obra: 'manual', capitulo: 'A', seccion: 'tablas A-1 a A-9' },
        },
      ],
      detalle: {
        titulo: 'El texto del manual',
        bloques: [
          { tipo: 'cita', cita: 'senalamiento.limite' },
          { tipo: 'silencio', silencio: 'senalamiento.suspendida' },
        ],
      },
    },
    {
      id: 'mesa',
      titulo: 'La mesa',
      parte: 'consigna',
      bloques: [
        { tipo: 'cita', cita: 'senalamiento.material' },
        {
          tipo: 'figura',
          figura: 'lamina-1',
          pie: 'Lámina 1: 25 figuras en cinco filas de cinco. Es la misma de Memoria visoespacial.',
          fuente: { obra: 'láminas', seccion: 'lámina 1' },
        },
        { tipo: 'silencio', silencio: 'senalamiento.mesa' },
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
          cita: 'senalamiento.consigna',
        },
        { tipo: 'cita', cita: 'senalamiento.repita' },
        { tipo: 'cita', cita: 'senalamiento.no-verbalizar' },
      ],
      detalle: {
        titulo: 'Lo que hay que resolver por cuenta propia',
        bloques: [
          { tipo: 'silencio', silencio: 'senalamiento.comienza' },
          { tipo: 'silencio', silencio: 'senalamiento.en-voz-alta' },
          { tipo: 'silencio', silencio: 'senalamiento.no-avisa' },
        ],
      },
    },
    {
      id: 'registro',
      titulo: 'Qué se anota',
      parte: 'calificacion',
      bloques: [
        { tipo: 'cita', cita: 'senalamiento.registro' },
        {
          tipo: 'figura',
          figura: 'senalamiento-ejemplo',
          pie: 'El ejemplo del manual: 16 señalamientos. La manzana y la estufa llevan dos números.',
          fuente: cap4('Ejemplo de calificación'),
        },
        { tipo: 'cita', cita: 'senalamiento.tiempo' },
      ],
    },
    {
      id: 'calificacion',
      titulo: 'Cómo se califica',
      parte: 'calificacion',
      bloques: [
        {
          tipo: 'figura',
          figura: 'contiguas',
          pie: 'Contiguas a la hormiga: las ocho que la rodean, también en diagonal.',
          fuente: cap4('Instrucciones'),
        },
        {
          tipo: 'datos',
          filas: [
            ['Contigua, del 1 al 12', 'no es acierto'],
            ['Contigua, desde el 13', 'sí es acierto'],
            ['Repetida', 'perseveración, nunca acierto'],
            ['Sin número', 'omisión'],
          ],
          fuente: cap4('Calificación'),
        },
        {
          tipo: 'analogia',
          texto:
            'Es como sentarse en un autobús: mientras hay sitio, nadie se sienta junto a otro. Cuando se llena, ya no queda más remedio, y nadie lo toma a mal.',
          limite:
            'El manual no explica por qué cambia la regla a los 12. Esta es una razón posible, no la suya.',
        },
      ],
      detalle: {
        titulo: 'El ejemplo del manual, y los códigos por grupo',
        bloques: [
          { tipo: 'cita', cita: 'senalamiento.ejemplo-14' },
          { tipo: 'cita', cita: 'senalamiento.ejemplo-total' },
          {
            tipo: 'contradiccion',
            lecturas: [
              {
                texto: 'Los aciertos son las figuras «que no hayan sido perseveradas». Con esa frase, el ejemplo daría 11.',
                fuente: cap4('Calificación'),
              },
              {
                texto: 'El ejemplo da 13: cuenta la primera vez que señaló la manzana y la estufa.',
                fuente: cap4('Ejemplo de calificación'),
              },
            ],
            manda: 'el ejemplo. La primera vez cuenta como acierto y la segunda, como perseveración.',
          },
          { tipo: 'silencio', silencio: 'senalamiento.doce' },
          {
            tipo: 'codigos',
            variables: ['senalamiento_tiempo', 'senalamiento_perseveraciones'],
          },
          {
            tipo: 'resumen',
            texto: 'Los aciertos no pasan por la tabla A: se suman tal cual al área dorsolateral. Las omisiones se anotan, pero no van a la hoja de resumen.',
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
            'senalamiento.contigua',
            'senalamiento.desde-12',
            'senalamiento.perseveracion',
            'senalamiento.omisiones',
            'senalamiento.registro',
            'senalamiento.repita',
            'senalamiento.no-verbalizar',
            'senalamiento.limite',
            'senalamiento.tiempo',
          ],
        },
      ],
    },
    {
      id: 'ejemplo',
      titulo: 'Ejemplo resuelto',
      parte: 'calificacion',
      bloques: [{ tipo: 'ejemplo', caso: 'tomas' }],
    },
  ],
}
