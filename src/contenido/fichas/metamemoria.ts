import type { Ficha, Fuente } from '../tipos'

const cap4 = (parte: string): Fuente => ({
  obra: 'manual',
  capitulo: 4,
  seccion: 'Metamemoria',
  parte,
})
const protocolo: Fuente = { obra: 'protocolo', seccion: 'subprueba 13' }

export const FICHA_DE_METAMEMORIA: Ficha = {
  subprueba: 'metamemoria',
  pantallas: [
    {
      id: 'mide',
      titulo: 'Qué mide',
      parte: 'teoria',
      bloques: [
        { tipo: 'cita', cita: 'metamemoria.objetivo' },
        { tipo: 'areas' },
        {
          tipo: 'analogia',
          texto:
            'Es el indicador de batería de la memoria. No guarda energía: dice cuánta queda. Quien asegura que recordará ocho palabras y recuerda cuatro tiene el indicador en verde y la batería a la mitad.',
          limite:
            'El indicador mide algo que ya está ahí. Esta predicción se hace antes de oír las palabras: es una apuesta sobre algo que todavía no ocurrió.',
        },
      ],
      detalle: {
        titulo: 'Lo que dice el capítulo 2',
        bloques: [
          { tipo: 'cita', cita: 'metamemoria.estima' },
          { tipo: 'cita', cita: 'metamemoria.juicios' },
          {
            tipo: 'nota',
            texto:
              'No es una prueba de cuántas palabras recuerda. Dos personas pueden recordar seis en todos los ensayos: la que predice seis tiene cero errores, y la que predice nueve tiene quince. La diferencia está en lo que cada una sabe de su memoria.',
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
            ['Palabras', '9, siempre las mismas y en el mismo orden'],
            ['Ensayos', '5, aunque antes recuerde todas'],
          ],
          fuente: cap4('Tiempo de aplicación e Instrucciones'),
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
          { tipo: 'cita', cita: 'metamemoria.prueba' },
          { tipo: 'cita', cita: 'metamemoria.cinco' },
          { tipo: 'cita', cita: 'metamemoria.sin-limite' },
        ],
      },
    },
    {
      id: 'mesa',
      titulo: 'La mesa',
      parte: 'consigna',
      bloques: [
        { tipo: 'cita', cita: 'metamemoria.material' },
        { tipo: 'silencio', silencio: 'metamemoria.mesa' },
      ],
    },
    {
      id: 'consigna',
      titulo: 'La consigna',
      parte: 'consigna',
      bloques: [
        { tipo: 'consigna', cuando: 'Antes de leer nada', cita: 'metamemoria.consigna' },
        { tipo: 'cita', cita: 'metamemoria.lectura' },
        { tipo: 'cita', cita: 'metamemoria.decir-total' },
        {
          tipo: 'consigna',
          cuando: 'Antes de los ensayos 2, 3, 4 y 5, tras el total',
          cita: 'metamemoria.consigna-2',
        },
      ],
      detalle: {
        titulo: 'Lo que hay que resolver por cuenta propia',
        bloques: [
          { tipo: 'silencio', silencio: 'metamemoria.no-predice' },
          { tipo: 'silencio', silencio: 'metamemoria.mas-de-nueve' },
          { tipo: 'silencio', silencio: 'metamemoria.ritmo' },
          { tipo: 'cita', cita: 'metamemoria.orden-libre' },
          { tipo: 'silencio', silencio: 'metamemoria.termina' },
          { tipo: 'silencio', silencio: 'metamemoria.avisar-error' },
        ],
      },
    },
    {
      id: 'registro',
      titulo: 'Qué se anota',
      parte: 'calificacion',
      bloques: [
        {
          tipo: 'figura',
          figura: 'metamemoria-hoja',
          pie: 'Un ensayo anotado: arriba, lo que predijo; al lado de cada palabra, en qué lugar la dijo.',
          fuente: protocolo,
        },
        { tipo: 'cita', cita: 'metamemoria.prediccion' },
        { tipo: 'cita', cita: 'metamemoria.registro' },
      ],
    },
    {
      id: 'calificacion',
      titulo: 'De más y de menos',
      parte: 'calificacion',
      bloques: [
        {
          tipo: 'figura',
          figura: 'metamemoria-errores',
          pie: 'Los dos ejemplos del manual. El tipo de error dice hacia qué lado se equivocó.',
          fuente: cap4('Calificación, error'),
        },
        { tipo: 'cita', cita: 'metamemoria.sin-signo' },
        { tipo: 'cita', cita: 'metamemoria.sumar' },
        {
          tipo: 'nota',
          texto:
            'Los positivos y los negativos no se compensan. Quien un ensayo predice tres de más y al siguiente tres de menos no «acierta en promedio»: se equivocó dos veces, en direcciones contrarias.',
        },
      ],
      detalle: {
        titulo: 'Dos contradicciones, las palabras ajenas y los códigos por grupo',
        bloques: [
          {
            tipo: 'contradiccion',
            lecturas: [
              {
                texto: 'El total son las «palabras recordadas correctamente».',
                fuente: cap4('Calificación, total de palabras'),
              },
              {
                texto: 'El total son las «palabras referidas», y el error usa las «palabras dichas».',
                fuente: cap4('Registro y Calificación, error'),
              },
            ],
            manda:
              'las correctas. Si las intrusiones sumaran, inventar palabras mejoraría la puntuación.',
          },
          {
            tipo: 'contradiccion',
            lecturas: [
              {
                texto: 'El total de errores suma los positivos y los negativos. En su ejemplo son 5 y 2: darían 7.',
                fuente: cap4('Calificación, error'),
              },
              {
                texto: 'En ese ejemplo el total es 5: cuenta los ensayos con error, no los puntos.',
                fuente: cap4('Calificación, error'),
              },
            ],
            manda:
              'el ejemplo: se cuentan los ensayos. No cambia el resultado, porque a la hoja de resumen solo pasan los positivos y los negativos.',
          },
          { tipo: 'cita', cita: 'metamemoria.intrusiones' },
          { tipo: 'cita', cita: 'metamemoria.perseveraciones' },
          { tipo: 'codigos', variables: ['metamemoria_neg', 'metamemoria_pos'] },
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
            'metamemoria.consigna',
            'metamemoria.prediccion',
            'metamemoria.lectura',
            'metamemoria.decir-total',
            'metamemoria.orden-libre',
            'metamemoria.cinco',
            'metamemoria.registro',
            'metamemoria.total',
            'metamemoria.error',
            'metamemoria.positivos',
            'metamemoria.negativos',
            'metamemoria.total-errores',
            'metamemoria.intrusion',
            'metamemoria.perseveracion',
          ],
        },
      ],
    },
    {
      id: 'ejemplo',
      titulo: 'Ejemplo resuelto',
      parte: 'calificacion',
      bloques: [{ tipo: 'ejemplo', caso: 'clara' }],
    },
  ],
}
