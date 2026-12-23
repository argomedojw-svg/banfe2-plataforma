import type { Ficha, Fuente } from '../tipos'

const enLa = (forma: 'A' | 'B') => (parte: string): Fuente => ({
  obra: 'manual',
  capitulo: 4,
  seccion: `Efecto Stroop Forma ${forma}`,
  parte,
})
const formaA = enLa('A')
const formaB = enLa('B')
const cap2: Fuente = {
  obra: 'manual',
  capitulo: 2,
  seccion: 'Descripción de las pruebas',
  parte: 'Efecto Stroop',
}

export const FICHA_DE_STROOP_A: Ficha = {
  subprueba: 'stroop-a',
  pantallas: [
    {
      id: 'mide',
      titulo: 'Qué mide',
      parte: 'teoria',
      bloques: [
        { tipo: 'cita', cita: 'stroop-a.objetivo' },
        {
          tipo: 'figura',
          figura: 'stroop-efecto',
          pie: 'Di en voz alta el color de cada tinta, no la palabra. ¿Cuál te costó más?',
          fuente: { obra: 'láminas', seccion: 'lámina 4, columnas 1 y 3' },
        },
        { tipo: 'areas' },
        {
          tipo: 'analogia',
          texto:
            'Es como cantar una canción conocida con otra letra: la de siempre sale sola, y hay que frenarla en cada verso.',
          limite:
            'En la canción chocan dos recuerdos parecidos. Aquí chocan dos tareas muy desiguales: leer, que ya es automático, y nombrar un color, que no lo es.',
        },
      ],
      detalle: {
        titulo: 'Lo que dice el capítulo 2',
        bloques: [
          { tipo: 'cita', cita: 'stroop-a.areas' },
          { tipo: 'cita', cita: 'stroop-a.neutral' },
          { tipo: 'cita', cita: 'stroop-a.conflicto' },
          {
            tipo: 'contradiccion',
            lecturas: [
              {
                texto: 'Cuando solo hay que leer, la palabra coincide con el color de su tinta.',
                fuente: cap2,
              },
              {
                texto:
                  'De las 53 palabras sin subrayar, 28 están impresas en una tinta distinta.',
                fuente: { obra: 'láminas', seccion: 'lámina 4' },
              },
            ],
            manda:
              'la lámina, que es lo que se aplica. La descripción del capítulo 2 sí se cumple en la lámina 5.',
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
            ['Puntuación máxima', '84 aciertos: 14 columnas de 6 palabras'],
          ],
          fuente: formaA('Tiempo de aplicación, Puntuación máxima e Instrucciones'),
        },
      ],
      detalle: {
        titulo: 'El texto del manual',
        bloques: [
          { tipo: 'cita', cita: 'stroop-a.edad' },
          { tipo: 'cita', cita: 'stroop-a.limite' },
          { tipo: 'silencio', silencio: 'stroop-a.suspendida' },
        ],
      },
    },
    {
      id: 'mesa',
      titulo: 'La mesa',
      parte: 'consigna',
      bloques: [
        { tipo: 'cita', cita: 'stroop-a.material' },
        {
          tipo: 'figura',
          figura: 'lamina-4',
          pie: 'La lámina 4. Se lee por columnas: las siete de arriba y después las siete de abajo.',
          fuente: { obra: 'láminas', seccion: 'lámina 4' },
        },
        { tipo: 'silencio', silencio: 'stroop-a.mesa' },
      ],
    },
    {
      id: 'consigna',
      titulo: 'La consigna',
      parte: 'consigna',
      bloques: [
        { tipo: 'consigna', cuando: 'Con la lámina ya puesta', cita: 'stroop-a.consigna' },
        {
          tipo: 'nota',
          texto:
            'Son dos reglas en una: leer y, si está subrayada, decir el color. El gesto de señalar arriba y abajo evita que salte de la primera columna a la octava.',
        },
      ],
      detalle: {
        titulo: 'Lo que hay que resolver por cuenta propia',
        bloques: [
          { tipo: 'silencio', silencio: 'stroop-a.nombres' },
          { tipo: 'silencio', silencio: 'stroop-a.salta' },
          { tipo: 'silencio', silencio: 'stroop-a.olvida' },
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
          figura: 'stroop-a-hoja',
          pie: 'La hoja no repite la lámina: trae la respuesta correcta. Las que son un color van en ese color; aquí, además, con una raya debajo.',
          fuente: { obra: 'protocolo', seccion: 'subprueba 8' },
        },
        { tipo: 'cita', cita: 'stroop-a.registro' },
        { tipo: 'cita', cita: 'stroop-a.empieza' },
      ],
      detalle: {
        titulo: 'El texto del manual',
        bloques: [
          { tipo: 'cita', cita: 'stroop-a.clave' },
          { tipo: 'cita', cita: 'stroop-a.tiempo' },
        ],
      },
    },
    {
      id: 'calificacion',
      titulo: 'Cómo se califica',
      parte: 'calificacion',
      bloques: [
        {
          tipo: 'figura',
          figura: 'stroop-errores',
          pie: 'Cuatro respuestas a dos palabras de la lámina 4.',
          fuente: formaA('Calificación'),
        },
        { tipo: 'cita', cita: 'stroop-a.stroop' },
        { tipo: 'cita', cita: 'stroop-a.no-stroop' },
        { tipo: 'cita', cita: 'stroop-a.parcial' },
      ],
      detalle: {
        titulo: 'Un caso dudoso, y los códigos por grupo',
        bloques: [
          {
            tipo: 'contradiccion',
            lecturas: [
              {
                texto: 'Error Stroop es decir «la palabra subrayada en lugar del color».',
                fuente: formaA('Calificación'),
              },
              {
                texto: 'Error Stroop es «cuando se denomina mal el color», sea cual sea la respuesta.',
                fuente: cap2,
              },
            ],
            manda:
              'la segunda, que también es la de la forma B. Si dice un tercer color, ni la palabra ni la tinta, cuenta como error Stroop.',
          },
          { tipo: 'cita', cita: 'stroop-a.aciertos' },
          { tipo: 'codigos', variables: ['stroopA_errores_stroop', 'stroopA_tiempo'] },
          {
            tipo: 'resumen',
            texto:
              'Los aciertos se suman tal cual al área orbitomedial. Los errores no Stroop se anotan, pero no van a la hoja de resumen.',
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
            'stroop-a.parcial',
            'stroop-a.stroop',
            'stroop-a.no-stroop',
            'stroop-a.registro',
            'stroop-a.aciertos',
            'stroop-a.consigna',
            'stroop-a.edad',
            'stroop-a.tiempo',
            'stroop-a.limite',
          ],
        },
      ],
    },
    {
      id: 'ejemplo',
      titulo: 'Ejemplo resuelto',
      parte: 'calificacion',
      bloques: [{ tipo: 'ejemplo', caso: 'ivan' }],
    },
  ],
}

export const FICHA_DE_STROOP_B: Ficha = {
  subprueba: 'stroop-b',
  pantallas: [
    {
      id: 'mide',
      titulo: 'Qué mide',
      parte: 'teoria',
      bloques: [
        { tipo: 'cita', cita: 'stroop-b.objetivo' },
        { tipo: 'areas' },
        {
          tipo: 'nota',
          texto:
            'La forma A y la B miden lo mismo con distinta señal. En la A avisa la raya, palabra por palabra. En la B avisas tú, columna por columna, y la persona tiene que sostener la regla durante seis palabras.',
        },
        {
          tipo: 'analogia',
          texto:
            'Es como un cruce donde la luz cambia de quién es el paso: además de frenar, hay que acordarse de qué luz está puesta.',
          limite:
            'En el cruce la luz sigue encendida. Aquí el aviso se oye una sola vez, al empezar la columna.',
        },
      ],
      detalle: {
        titulo: 'Lo que dice el capítulo 2',
        bloques: [{ tipo: 'cita', cita: 'stroop-b.dos-formas' }],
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
            ['Puntuación máxima', '84 aciertos: 14 columnas de 6 palabras'],
          ],
          fuente: formaB('Tiempo de aplicación, Puntuación máxima e Instrucciones'),
        },
      ],
      detalle: {
        titulo: 'El texto del manual',
        bloques: [
          { tipo: 'cita', cita: 'stroop-b.edad' },
          { tipo: 'cita', cita: 'stroop-b.limite' },
          { tipo: 'silencio', silencio: 'stroop-a.suspendida' },
        ],
      },
    },
    {
      id: 'mesa',
      titulo: 'La mesa',
      parte: 'consigna',
      bloques: [
        { tipo: 'cita', cita: 'stroop-b.material' },
        {
          tipo: 'figura',
          figura: 'lamina-5',
          pie: 'La lámina 5. No tiene palabras subrayadas: qué hacer en cada columna lo dices tú.',
          fuente: { obra: 'láminas', seccion: 'lámina 5' },
        },
        { tipo: 'silencio', silencio: 'stroop-a.mesa' },
      ],
    },
    {
      id: 'consigna',
      titulo: 'La consigna, y los avisos',
      parte: 'consigna',
      bloques: [
        { tipo: 'consigna', cuando: 'Con la lámina ya puesta', cita: 'stroop-b.consigna' },
        { tipo: 'cita', cita: 'stroop-b.indicar' },
        { tipo: 'silencio', silencio: 'stroop-b.tarde' },
      ],
      detalle: {
        titulo: '¿También se dice «leer»?',
        bloques: [
          {
            tipo: 'contradiccion',
            lecturas: [
              {
                texto:
                  'La primera y la tercera columna se leen «de manera normal». Solo se avisa de las de «color».',
                fuente: formaB('Instrucciones'),
              },
              {
                texto: 'En las columnas en negro, el evaluador «debe mencionar "leer"».',
                fuente: formaB('Registro'),
              },
            ],
            manda:
              'el Registro, que además coincide con la consigna: «Cuando yo señale una columna con mi dedo y diga "leer"…». Se avisa en las catorce.',
          },
          { tipo: 'cita', cita: 'stroop-b.alternar' },
          { tipo: 'silencio', silencio: 'stroop-b.sigue' },
          { tipo: 'silencio', silencio: 'stroop-a.nombres' },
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
          figura: 'stroop-b-hoja',
          pie: 'La respuesta correcta de cada palabra. En las columnas pares hay que decir el color: van en ese color y, aquí, con una raya debajo.',
          fuente: { obra: 'protocolo', seccion: 'subprueba 15' },
        },
        { tipo: 'cita', cita: 'stroop-b.registro' },
        {
          tipo: 'nota',
          texto:
            'El protocolo no trae un espacio aparte para la respuesta. Aquí se usan las marcas de la forma A: palomita si coincide, X si no.',
        },
      ],
      detalle: {
        titulo: 'El texto del manual',
        bloques: [
          { tipo: 'cita', cita: 'stroop-b.clave' },
          { tipo: 'cita', cita: 'stroop-b.tiempo' },
        ],
      },
    },
    {
      id: 'calificacion',
      titulo: 'Cómo se califica',
      parte: 'calificacion',
      bloques: [
        { tipo: 'cita', cita: 'stroop-b.stroop' },
        { tipo: 'cita', cita: 'stroop-b.no-stroop' },
        { tipo: 'cita', cita: 'stroop-b.parcial' },
        {
          tipo: 'nota',
          texto:
            'La columna decide el tipo de error, no la respuesta. El mismo fallo es Stroop en una columna de «color» y no Stroop en una de «leer».',
        },
      ],
      detalle: {
        titulo: 'Los códigos por grupo',
        bloques: [
          { tipo: 'cita', cita: 'stroop-b.aciertos' },
          { tipo: 'codigos', variables: ['stroopB_errores_stroop', 'stroopB_tiempo'] },
          {
            tipo: 'resumen',
            texto:
              'Los aciertos se suman tal cual al área orbitomedial. Los errores no Stroop se anotan, pero no van a la hoja de resumen.',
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
            'stroop-b.indicar',
            'stroop-b.stroop',
            'stroop-b.no-stroop',
            'stroop-b.parcial',
            'stroop-b.registro',
            'stroop-b.aciertos',
            'stroop-b.consigna',
            'stroop-b.edad',
            'stroop-b.tiempo',
            'stroop-b.limite',
          ],
        },
      ],
    },
    {
      id: 'ejemplo',
      titulo: 'Ejemplo resuelto',
      parte: 'calificacion',
      bloques: [{ tipo: 'ejemplo', caso: 'alma' }],
    },
  ],
}
