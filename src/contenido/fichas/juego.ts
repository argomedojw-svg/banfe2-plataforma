import type { Ficha, Fuente } from '../tipos'

const cap4 = (parte: string): Fuente => ({
  obra: 'manual',
  capitulo: 4,
  seccion: 'Juego de cartas',
  parte,
})
const cap2: Fuente = {
  obra: 'manual',
  capitulo: 2,
  seccion: 'Descripción de las pruebas',
  parte: 'Juego de cartas',
}
const protocolo: Fuente = { obra: 'protocolo', seccion: 'subprueba 10' }

export const FICHA_DE_JUEGO: Ficha = {
  subprueba: 'juego',
  pantallas: [
    {
      id: 'mide',
      titulo: 'Qué mide',
      parte: 'teoria',
      bloques: [
        { tipo: 'cita', cita: 'juego.objetivo' },
        { tipo: 'areas' },
        {
          tipo: 'analogia',
          texto:
            'Son dos empleos. Uno paga poco y casi nunca descuenta. El otro paga cinco veces más, pero muchos días te quita más del doble de lo que te dio. La primera mañana conviene el segundo; a fin de mes, el primero.',
          limite:
            'Un empleo se firma sabiendo las condiciones. Aquí nadie las dice: hay que descubrirlas carta a carta, y en eso consiste la prueba.',
        },
      ],
      detalle: {
        titulo: 'Lo que dice el capítulo 2',
        bloques: [
          { tipo: 'cita', cita: 'juego.estima' },
          { tipo: 'cita', cita: 'juego.corto-plazo' },
          { tipo: 'cita', cita: 'juego.orbitofrontal' },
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
            ['También termina', 'al llenarse las 54 casillas'],
            ['Cartas de puntos', '5 bloques de 18'],
          ],
          fuente: cap4('Tiempo de aplicación, Instrucciones y Registro'),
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
          { tipo: 'cita', cita: 'juego.limite' },
          { tipo: 'cita', cita: 'juego.ritmo' },
          {
            tipo: 'nota',
            texto:
              'Cinco minutos entre 54 casillas son unos cinco segundos y medio por carta: lo justo para que elija, descubras el castigo, lo digas y lo anotes. Ensáyalo con el cronómetro antes de aplicarla.',
          },
        ],
      },
    },
    {
      id: 'mesa',
      titulo: 'La mesa',
      parte: 'consigna',
      bloques: [
        { tipo: 'cita', cita: 'juego.montaje' },
        {
          tipo: 'figura',
          figura: 'juego-mesa',
          pie: 'La mesa vista por la persona. Tú estás enfrente: desde tu silla, el bloque 1 queda a tu derecha.',
          fuente: cap4('Instrucciones, esquema'),
        },
        { tipo: 'silencio', silencio: 'juego.mesa' },
      ],
      detalle: {
        titulo: 'El material y los castigos, en palabras del manual',
        bloques: [
          { tipo: 'cita', cita: 'juego.material' },
          { tipo: 'cita', cita: 'juego.boca-abajo' },
          {
            tipo: 'nota',
            texto:
              'El esquema del manual está dibujado desde el lado de quien evalúa: por eso ahí se lee 5, 4, 3, 2, 1 y los números salen al revés. Es la misma mesa, vista desde la otra silla.',
          },
        ],
      },
    },
    {
      id: 'castigos',
      titulo: 'El orden de los castigos',
      parte: 'consigna',
      bloques: [
        { tipo: 'cita', cita: 'juego.secuencia' },
        {
          tipo: 'analogia',
          texto:
            'Es el mazo que un mago deja preparado antes de la función: parece que las cartas salen al azar y ya estaban ordenadas. Si alguien lo baraja, el truco se cae.',
          limite:
            'El mago ordena para engañar. Aquí el orden es lo que hace justa la prueba: todas las personas juegan la misma partida, y por eso se pueden comparar con el baremo.',
        },
        { tipo: 'silencio', silencio: 'juego.carta-dudosa' },
      ],
      detalle: {
        titulo: 'Con qué frecuencia castiga cada bloque',
        bloques: [
          { tipo: 'cita', cita: 'juego.frecuencia' },
          {
            tipo: 'nota',
            texto:
              'Con la secuencia de tu archivo de datos, las 18 cartas de cada bloque traen 2, 4, 6, 8 y 10 castigos. Quien agotara un bloque entero acabaría con +14, +24, +24, +8 y −30 puntos. La primera carta de los cinco es un 0: al empezar, ningún bloque avisa.',
          },
        ],
      },
    },
    {
      id: 'consigna',
      titulo: 'La consigna',
      parte: 'consigna',
      bloques: [
        { tipo: 'consigna', cuando: 'Con los bloques en su sitio', cita: 'juego.consigna' },
        { tipo: 'cita', cita: 'juego.incierto' },
        {
          tipo: 'nota',
          texto:
            'La consigna explica cómo funciona el castigo y calla lo decisivo: que unos bloques castigan más que otros. Si te preguntan, no lo confirmes.',
        },
      ],
    },
    {
      id: 'turno',
      titulo: 'Cada carta, siempre igual',
      parte: 'consigna',
      bloques: [
        { tipo: 'cita', cita: 'juego.voz-alta' },
        { tipo: 'cita', cita: 'juego.esperar' },
        { tipo: 'cita', cita: 'juego.columnas' },
      ],
      detalle: {
        titulo: 'Lo que hay que resolver por cuenta propia',
        bloques: [
          { tipo: 'silencio', silencio: 'juego.decir-cero' },
          { tipo: 'silencio', silencio: 'juego.cuanto-llevo' },
          { tipo: 'silencio', silencio: 'juego.bloque-agotado' },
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
          figura: 'juego-registro',
          pie: 'El ejemplo del manual: once cartas. La cuarta, la novena y la undécima trajeron castigo.',
          fuente: cap4('Registro, ejemplo de anotación'),
        },
        { tipo: 'cita', cita: 'juego.registro' },
        { tipo: 'cita', cita: 'juego.castigo' },
      ],
      detalle: {
        titulo: 'Cuántas casillas: el material se contradice',
        bloques: [
          {
            tipo: 'contradiccion',
            lecturas: [
              { texto: 'Las casillas de registro son 54.', fuente: cap4('Registro') },
              { texto: 'La tabla trae dos tiras de 25: son 50.', fuente: protocolo },
            ],
            manda:
              '54, la cifra del manual. En tu hoja de papel, agrega cuatro columnas al final antes de empezar.',
          },
        ],
      },
    },
    {
      id: 'preguntas',
      titulo: 'Las preguntas finales',
      parte: 'calificacion',
      bloques: [
        { tipo: 'consigna', cuando: 'Al terminar', cita: 'juego.tres-preguntas' },
        {
          tipo: 'contradiccion',
          lecturas: [
            { texto: 'Son tres preguntas.', fuente: cap4('Registro') },
            {
              texto: 'Son cuatro: agrega «¿Cree que ganó o que perdió?».',
              fuente: protocolo,
            },
          ],
          manda:
            'las tres del manual y, después, la cuarta. Ninguna da puntos, así que hacerla no cambia el resultado y sí informa.',
        },
        { tipo: 'silencio', silencio: 'juego.respuestas' },
      ],
      detalle: {
        titulo: 'Con las cartas delante o sin ellas',
        bloques: [{ tipo: 'silencio', silencio: 'juego.recoger' }],
      },
    },
    {
      id: 'calificacion',
      titulo: 'De los puntos a dos cifras',
      parte: 'calificacion',
      bloques: [
        {
          tipo: 'figura',
          figura: 'juego-calificacion',
          pie: 'El ejemplo del manual: 81 puntos ganados menos 62 de castigo son 19. De 25 cartas, 14 son de riesgo: el 56 %.',
          fuente: cap4('Ejemplo de calificación'),
        },
        { tipo: 'cita', cita: 'juego.total' },
        { tipo: 'silencio', silencio: 'juego.negativa' },
      ],
      detalle: {
        titulo: 'Las cuentas, el porcentaje y los códigos por grupo',
        bloques: [
          { tipo: 'cita', cita: 'juego.puntos' },
          { tipo: 'cita', cita: 'juego.quita' },
          { tipo: 'cita', cita: 'juego.riesgo' },
          {
            tipo: 'contradiccion',
            lecturas: [
              {
                texto: 'El porcentaje «resulta al promediar las selecciones de las cartas 4 y 5».',
                fuente: cap2,
              },
              {
                texto: 'Las de 4 y las de 5, entre el total de cartas tomadas, por 100.',
                fuente: cap4('Ejemplo de calificación'),
              },
            ],
            manda: 'la del capítulo 4, que trae la cuenta hecha y coincide con el protocolo.',
          },
          { tipo: 'cita', cita: 'general.redondeo' },
          { tipo: 'codigos', variables: ['juego_puntuacion_total', 'juego_riesgo_pct'] },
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
            'juego.secuencia',
            'juego.montaje',
            'juego.boca-abajo',
            'juego.consigna',
            'juego.voz-alta',
            'juego.esperar',
            'juego.columnas',
            'juego.registro',
            'juego.castigo',
            'juego.cero',
            'juego.limite',
            'juego.preguntas',
            'juego.puntos',
            'juego.quita',
            'juego.total',
            'juego.riesgo',
            'juego.redondeo',
          ],
        },
      ],
    },
    {
      id: 'ejemplo',
      titulo: 'Ejemplo resuelto',
      parte: 'calificacion',
      bloques: [{ tipo: 'ejemplo', caso: 'rodrigo' }],
    },
  ],
}
