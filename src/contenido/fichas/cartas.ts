import type { Ficha, Fuente } from '../tipos'

const cap4 = (parte: string): Fuente => ({
  obra: 'manual',
  capitulo: 4,
  seccion: 'Clasificación de cartas',
  parte,
})

export const FICHA_DE_CARTAS: Ficha = {
  subprueba: 'cartas',
  pantallas: [
    {
      id: 'mide',
      titulo: 'Qué mide',
      parte: 'teoria',
      bloques: [
        { tipo: 'cita', cita: 'cartas.hipotesis' },
        { tipo: 'cita', cita: 'cartas.inhibir' },
        { tipo: 'cita', cita: 'cartas.mantener' },
        { tipo: 'areas' },
        {
          tipo: 'analogia',
          texto:
            'Es como un juego cuya regla cambia sin avisar. Solo oyes el silbato cuando te equivocas, y con eso tienes que deducir la regla nueva.',
          limite:
            'En un juego puedes preguntar las reglas. Aquí descubrirlas es la tarea, y el evaluador no las revela.',
        },
      ],
      detalle: {
        titulo: 'Lo que dice el capítulo 2',
        bloques: [
          { tipo: 'cita', cita: 'cartas.wisconsin' },
          {
            tipo: 'nota',
            texto:
              'CPFDL es la corteza prefrontal dorsolateral. Que la tarea se relacione con ella no permite lo contrario: una puntuación baja no localiza una lesión.',
          },
          {
            tipo: 'contradiccion',
            lecturas: [
              {
                texto: 'Las cartas de base tienen círculo, cruz, estrella y triángulo.',
                fuente: {
                  obra: 'manual',
                  capitulo: 2,
                  seccion: 'Descripción de las pruebas',
                  parte: 'Clasificación de cartas',
                },
              },
              {
                texto: 'Las figuras son cuadrado, octágono, rombo y trapecio.',
                fuente: cap4('Instrucciones'),
              },
            ],
            manda: 'Vale el capítulo 4: coincide con la lámina 2 y con las 64 tarjetas.',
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
            ['Tiempo límite', '10 minutos en total'],
            ['Cartas', '64'],
            ['Máximo', '64 aciertos'],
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
        titulo: 'Un límite que no encaja con las tablas',
        bloques: [
          { tipo: 'cita', cita: 'cartas.tiempo' },
          {
            tipo: 'contradiccion',
            lecturas: [
              {
                texto: 'La prueba se suspende a los 10 minutos, que son 600 segundos.',
                fuente: cap4('Tiempo de aplicación'),
              },
              {
                texto:
                  'En cinco grupos, el código 1 del tiempo empieza más tarde: 607 segundos de 12 a 13 años, 688 de 10 a 11, 732 de 66 a 80, 760 de 16 a 30 y 795 de 31 a 55, estos dos con escolaridad de 4 a 9.',
                fuente: { obra: 'manual', capitulo: 'A', seccion: 'tablas A-3, A-4, A-6, A-8 y A-9' },
              },
            ],
            manda:
              'Se suspende a los 10 minutos. En esos cinco grupos el código 1 del tiempo no se puede alcanzar.',
          },
        ],
      },
    },
    {
      id: 'mesa',
      titulo: 'La mesa',
      parte: 'consigna',
      bloques: [
        { tipo: 'cita', cita: 'cartas.material' },
        {
          tipo: 'figura',
          figura: 'lamina-2',
          pie: 'La lámina 2: las cuatro cartas de base. Va frente a la persona, junto con el grupo de cartas.',
          fuente: { obra: 'láminas', seccion: 'lámina 2' },
        },
        { tipo: 'silencio', silencio: 'cartas.mesa' },
      ],
      detalle: {
        titulo: 'Las 64 tarjetas, en su orden',
        bloques: [
          {
            tipo: 'figura',
            figura: 'tarjetas',
            pie: 'Cada combinación de número, forma y color aparece una sola vez. Se toman de arriba abajo, en este orden.',
            fuente: { obra: 'tarjetas', seccion: 'MP100-6' },
          },
          { tipo: 'cita', cita: 'cartas.colocar' },
        ],
      },
    },
    {
      id: 'consigna',
      titulo: 'La consigna',
      parte: 'consigna',
      bloques: [
        {
          tipo: 'consigna',
          cuando: 'Con la lámina 2 y las cartas frente a la persona',
          cita: 'cartas.consigna',
        },
        {
          tipo: 'datos',
          filas: [
            ['Si acierta', 'no digas nada'],
            ['Si falla', 'di «incorrecto»'],
            ['La carta ya puesta', 'se queda en su sitio'],
          ],
          fuente: cap4('Instrucciones'),
        },
      ],
      detalle: {
        titulo: 'Si pregunta, duda o quiere corregir',
        bloques: [
          { tipo: 'cita', cita: 'cartas.no-mover' },
          { tipo: 'cita', cita: 'cartas.refuerzo' },
          { tipo: 'silencio', silencio: 'cartas.pregunta-criterio' },
          {
            tipo: 'nota',
            texto:
              'La consigna avisa de que los criterios cambiarán, pero no los nombra. Si dices «por color», ya no mides si la persona sabe generar la hipótesis.',
          },
        ],
      },
    },
    {
      id: 'criterios',
      titulo: 'Los criterios y el cambio',
      parte: 'consigna',
      bloques: [
        {
          tipo: 'datos',
          filas: [
            ['1.ª y 6.ª serie', 'Color (C)'],
            ['2.ª y 4.ª serie', 'Forma (F)'],
            ['3.ª y 5.ª serie', 'Número (N)'],
          ],
          fuente: cap4('Instrucciones'),
        },
        { tipo: 'cita', cita: 'cartas.cambio' },
        {
          tipo: 'analogia',
          texto:
            'Es como la tarjeta de la cafetería: al décimo sello cambias de premio. Da igual si fuiste diez días seguidos o si faltaste tres semanas.',
          limite:
            'La cafetería te avisa cuando la completas. Aquí el cambio se hace en silencio y la persona lo descubre al equivocarse.',
        },
        { tipo: 'cita', cita: 'cartas.no-avisar' },
      ],
      detalle: {
        titulo: 'Cómo no perder la cuenta',
        bloques: [
          { tipo: 'cita', cita: 'cartas.secuencia' },
          { tipo: 'cita', cita: 'cartas.numerar' },
          { tipo: 'cita', cita: 'cartas.siguiente-circulo' },
          { tipo: 'silencio', silencio: 'cartas.sexta' },
        ],
      },
    },
    {
      id: 'signos',
      titulo: 'Los cuatro signos',
      parte: 'calificacion',
      bloques: [
        {
          tipo: 'figura',
          figura: 'signos',
          pie: 'Los mismos signos ordenan toda esta aplicación.',
          fuente: cap4('Registro'),
        },
        {
          tipo: 'figura',
          figura: 'cartas-subrayado',
          pie: 'El criterio es Color y la carta también coincide en forma. Es un acierto: la forma solo se subraya.',
          fuente: cap4('Calificación, Aciertos'),
        },
        {
          tipo: 'figura',
          figura: 'cartas-equis',
          pie: 'El criterio es Color y la carta coincide en forma y en número. Se tachan los dos y es un solo error.',
          fuente: cap4('Calificación, Errores'),
        },
        { tipo: 'cita', cita: 'cartas.no-preguntar' },
      ],
      detalle: {
        titulo: 'El texto de cada signo',
        bloques: [
          { tipo: 'cita', cita: 'cartas.circulo' },
          { tipo: 'cita', cita: 'cartas.diagonal' },
          { tipo: 'cita', cita: 'cartas.subrayado' },
          { tipo: 'cita', cita: 'cartas.equis' },
          { tipo: 'cita', cita: 'cartas.otro' },
        ],
      },
    },
    {
      id: 'clases',
      titulo: 'Perseverar: enseguida o más tarde',
      parte: 'calificacion',
      bloques: [
        {
          tipo: 'figura',
          figura: 'cartas-perseveracion',
          pie: 'Tres veces forma cuando el criterio es Color: un error y dos perseveraciones.',
          fuente: cap4('Calificación, Perseveraciones'),
        },
        {
          tipo: 'figura',
          figura: 'cartas-diferida',
          pie: 'Forma, número, otro y otra vez forma: la cuarta es una perseveración diferida.',
          fuente: cap4('Calificación, Perseveraciones diferidas'),
        },
        {
          tipo: 'analogia',
          texto:
            'Tocas un timbre y no abren. Volver a tocarlo enseguida es perseverar. Probar otras puertas y regresar a ese timbre es una perseveración diferida.',
          limite:
            'Regresar al timbre puede ser sensato, porque alguien pudo llegar. Aquí la respuesta ya fue «incorrecto» y no cambia hasta los diez aciertos.',
        },
      ],
      detalle: {
        titulo: 'Las definiciones completas',
        bloques: [
          { tipo: 'cita', cita: 'cartas.error-normal' },
          { tipo: 'cita', cita: 'cartas.perseveracion' },
          { tipo: 'cita', cita: 'cartas.diferida' },
          { tipo: 'cita', cita: 'cartas.cinco' },
          { tipo: 'cita', cita: 'cartas.otro-error' },
        ],
      },
    },
    {
      id: 'mantenimiento',
      titulo: 'Soltar el criterio correcto',
      parte: 'calificacion',
      bloques: [
        {
          tipo: 'figura',
          figura: 'cartas-mantenimiento',
          pie: 'Cuatro aciertos seguidos con Color y la quinta por forma: error de mantenimiento.',
          fuente: cap4('Calificación, Errores de mantenimiento'),
        },
        { tipo: 'cita', cita: 'cartas.mantenimiento' },
        {
          tipo: 'analogia',
          texto:
            'Es como encontrar la llave que abre, usarla tres veces y a la cuarta probar otra. No es que no la hayas encontrado: es que no te quedaste con ella.',
          limite:
            'Nadie duda de una llave que abre. Aquí el acierto solo se nota porque el evaluador calla, y ese silencio se puede malinterpretar.',
        },
      ],
      detalle: {
        titulo: 'Justo después de un cambio',
        bloques: [{ tipo: 'silencio', silencio: 'cartas.tras-el-cambio' }],
      },
    },
    {
      id: 'elegir',
      titulo: 'Cuando caben dos clases',
      parte: 'calificacion',
      bloques: [
        {
          tipo: 'figura',
          figura: 'cartas-doble',
          pie: 'La última fila cumple dos definiciones: rompe una racha de tres aciertos y repite el criterio equivocado de cuatro ensayos antes.',
          fuente: cap4('Calificación'),
        },
        { tipo: 'cita', cita: 'cartas.elegir' },
        { tipo: 'silencio', silencio: 'cartas.cual-elegir' },
      ],
      detalle: {
        titulo: 'Las dos combinaciones posibles',
        bloques: [
          {
            tipo: 'nota',
            texto:
              'Perseveración con diferida: la carta coincide con dos criterios equivocados, uno del ensayo anterior y otro de más atrás. Mantenimiento con diferida: tras tres aciertos justos, vuelve al criterio equivocado de cuatro ensayos antes. Con las definiciones del manual no sale ninguna otra.',
          },
        ],
      },
    },
    {
      id: 'calificacion',
      titulo: 'Cómo se califica',
      parte: 'calificacion',
      bloques: [
        {
          tipo: 'datos',
          filas: [
            ['Aciertos', 'se cuentan; pasan sin codificar'],
            ['Perseveraciones', 'se cuentan'],
            ['Perseveraciones diferidas', 'se cuentan'],
            ['Errores de mantenimiento', 'se cuentan'],
            ['Tiempo', 'total, en segundos'],
          ],
          fuente: { obra: 'protocolo', seccion: 'hoja de resumen' },
        },
        {
          tipo: 'nota',
          texto:
            'Para comprobar el conteo, suma aciertos, errores, perseveraciones, diferidas y mantenimiento: debe dar el número de cartas colocadas. Sale de que cada carta tiene una sola clase.',
        },
        { tipo: 'cita', cita: 'cartas.minutos' },
      ],
      detalle: {
        titulo: 'Del natural al código, por grupo',
        bloques: [
          {
            tipo: 'codigos',
            variables: [
              'cartas_mantenimiento',
              'cartas_perseveraciones',
              'cartas_perseveraciones_diferidas',
              'cartas_tiempo',
            ],
          },
          {
            tipo: 'resumen',
            texto:
              'Los errores sin más tienen casilla en el protocolo, pero no pasan a la hoja de resumen.',
            fuente: { obra: 'protocolo', seccion: 'hoja de registro y hoja de resumen' },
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
            'cartas.cambio',
            'cartas.coincidencias',
            'cartas.respuesta',
            'cartas.diferida',
            'cartas.mantenimiento',
            'cartas.elegir',
            'cartas.no-preguntar',
            'cartas.no-mover',
            'cartas.tiempo',
          ],
        },
      ],
    },
    {
      id: 'ejemplo',
      titulo: 'Ejemplo resuelto',
      parte: 'calificacion',
      bloques: [{ tipo: 'ejemplo', caso: 'diego' }],
    },
  ],
}
