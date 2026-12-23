import type { Ficha, Fuente } from '../tipos'

const cap4 = (parte: string): Fuente => ({
  obra: 'manual',
  capitulo: 4,
  seccion: 'Suma consecutiva',
  parte,
})

export const FICHA_DE_SUMA: Ficha = {
  subprueba: 'suma',
  pantallas: [
    {
      id: 'mide',
      titulo: 'Qué mide',
      parte: 'teoria',
      bloques: [
        { tipo: 'cita', cita: 'suma.objetivo' },
        { tipo: 'areas' },
        {
          tipo: 'analogia',
          texto:
            'Es como echar monedas de cinco en una alcancía cerrada y decir cada vez cuánto hay dentro. No puedes mirar: el total nuevo sale de recordar el anterior.',
          limite:
            'La alcancía guarda el total aunque lo olvides. Aquí no: si pierdes el último número, solo queda lo que recuerdes.',
        },
      ],
      detalle: {
        titulo: '¿En orden inverso?',
        bloques: [
          {
            tipo: 'contradiccion',
            lecturas: [
              {
                texto: 'Suma y resta juntas evalúan «secuencias en orden inverso».',
                fuente: { obra: 'manual', capitulo: 2, seccion: 'Estructura' },
              },
              {
                texto:
                  'La resta evalúa operaciones «consecutivas e inversas». La suma, solo «consecutivas».',
                fuente: {
                  obra: 'manual',
                  capitulo: 4,
                  seccion: 'Resta consecutiva y Suma consecutiva',
                  parte: 'Objetivo',
                },
              },
            ],
            manda: 'el capítulo 4. Sumar de cinco en cinco avanza: el orden inverso es de la resta.',
          },
          { tipo: 'cita', cita: 'suma.inversa' },
          {
            tipo: 'nota',
            texto:
              'Las terminaciones se alternan: 6, 1, 6, 1… Quien descubre el patrón deja de calcular y lo sigue. No es una falta, pero conviene saberlo al interpretar.',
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
            ['Edad', 'desde los 8 años'],
            ['Tiempo límite', '5 minutos'],
            ['Puntuación máxima', '20 aciertos'],
          ],
          fuente: cap4('Tiempo de aplicación, Puntuación máxima e Instrucciones'),
        },
      ],
      detalle: {
        titulo: 'El texto del manual',
        bloques: [
          { tipo: 'cita', cita: 'suma.edad' },
          { tipo: 'cita', cita: 'suma.limite' },
          { tipo: 'silencio', silencio: 'resta.suspendida' },
        ],
      },
    },
    {
      id: 'mesa',
      titulo: 'La mesa',
      parte: 'consigna',
      bloques: [
        { tipo: 'cita', cita: 'suma.material' },
        {
          tipo: 'figura',
          figura: 'suma-hoja',
          pie: 'Las 20 respuestas correctas van impresas, de 6 a 101.',
          fuente: { obra: 'protocolo', seccion: 'subprueba 5' },
        },
        { tipo: 'silencio', silencio: 'suma.mesa' },
      ],
    },
    {
      id: 'consigna',
      titulo: 'La consigna',
      parte: 'consigna',
      bloques: [
        { tipo: 'consigna', cuando: 'Para empezar', cita: 'suma.consigna' },
        { tipo: 'cita', cita: 'suma.parar' },
        { tipo: 'cita', cita: 'suma.dedos' },
      ],
      detalle: {
        titulo: 'Lo que hay que resolver por cuenta propia',
        bloques: [
          { tipo: 'silencio', silencio: 'suma.parar' },
          { tipo: 'silencio', silencio: 'resta.dedos' },
          { tipo: 'silencio', silencio: 'resta.pregunta' },
        ],
      },
    },
    {
      id: 'registro',
      titulo: 'Qué se anota',
      parte: 'calificacion',
      bloques: [
        { tipo: 'cita', cita: 'suma.registro' },
        { tipo: 'cita', cita: 'suma.inicio' },
        { tipo: 'cita', cita: 'suma.tiempo' },
        { tipo: 'silencio', silencio: 'suma.repite' },
      ],
    },
    {
      id: 'calificacion',
      titulo: 'Cómo se califica',
      parte: 'calificacion',
      bloques: [
        {
          tipo: 'figura',
          figura: 'suma-ejemplo',
          pie: 'Dijo 45 en vez de 46 y siguió bien desde ahí: un solo error. Debajo, cuánto subió cada vez.',
          fuente: cap4('Calificación'),
        },
        { tipo: 'cita', cita: 'suma.errores' },
        { tipo: 'cita', cita: 'suma.aciertos' },
        {
          tipo: 'nota',
          texto:
            'Es la misma regla de la resta: cada respuesta se compara con la anterior, no con la serie impresa. Lo que se califica es la suma, no el lugar.',
        },
      ],
      detalle: {
        titulo: 'Los códigos por grupo',
        bloques: [
          { tipo: 'codigos', variables: ['suma_tiempo'] },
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
            'suma.anterior',
            'suma.inicio',
            'suma.parar',
            'suma.dedos',
            'suma.registro',
            'suma.edad',
            'suma.tiempo',
            'suma.limite',
          ],
        },
      ],
    },
    {
      id: 'ejemplo',
      titulo: 'Ejemplo resuelto',
      parte: 'calificacion',
      bloques: [{ tipo: 'ejemplo', caso: 'renata' }],
    },
  ],
}
