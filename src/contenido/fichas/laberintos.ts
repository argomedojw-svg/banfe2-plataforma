import type { Ficha, Fuente } from '../tipos'

const cap4 = (parte: string): Fuente => ({
  obra: 'manual',
  capitulo: 4,
  seccion: 'Laberintos',
  parte,
})

export const FICHA_DE_LABERINTOS: Ficha = {
  subprueba: 'laberintos',
  pantallas: [
    {
      id: 'mide',
      titulo: 'Qué mide',
      parte: 'teoria',
      bloques: [
        { tipo: 'cita', cita: 'laberintos.objetivo' },
        { tipo: 'areas' },
        {
          tipo: 'analogia',
          texto:
            'Es como conducir por una ciudad que no conoces. Atravesar una pared es subirte a la acera: falla el control. Entrar a un camino sin salida es girar en la calle equivocada: falla el plan.',
          limite:
            'Quien conduce solo ve su calle. Aquí la persona tiene el plano entero delante y puede planear antes de mover el lápiz.',
        },
      ],
      detalle: {
        titulo: 'Lo que dice el capítulo 2',
        bloques: [
          { tipo: 'cita', cita: 'laberintos.limites' },
          { tipo: 'cita', cita: 'laberintos.planear' },
          { tipo: 'cita', cita: 'laberintos.que-evalua' },
          { tipo: 'cita', cita: 'laberintos.areas' },
          { tipo: 'cita', cita: 'laberintos.dificultad' },
          {
            tipo: 'nota',
            texto:
              'El manual relaciona la tarea con unas áreas del cerebro. Eso no funciona al revés: una puntuación baja no localiza una lesión.',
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
            ['6 y 7 años', '5 minutos por laberinto'],
            ['8 años o más', '4 minutos por laberinto'],
          ],
          fuente: cap4('Tiempo de aplicación'),
        },
        {
          tipo: 'resumen',
          texto: 'Se aplica a todas las edades: está en los once grupos normativos, de 6 a 80 años.',
          fuente: { obra: 'manual', capitulo: 'A', seccion: 'tablas A-1 a A-9' },
        },
        {
          tipo: 'nota',
          texto:
            'El límite es de cada laberinto, no de la prueba. El reloj vuelve a cero en cada uno.',
        },
      ],
      detalle: {
        titulo: 'El texto del manual',
        bloques: [{ tipo: 'cita', cita: 'laberintos.tiempo' }],
      },
    },
    {
      id: 'mesa',
      titulo: 'La mesa',
      parte: 'consigna',
      bloques: [
        { tipo: 'cita', cita: 'laberintos.material' },
        {
          tipo: 'figura',
          figura: 'laberintos',
          pie: 'Los cinco laberintos, en su orden. Se empieza en el asterisco y se termina en la «S».',
          fuente: { obra: 'protocolo', seccion: 'páginas de laberintos' },
        },
        { tipo: 'silencio', silencio: 'laberintos.mesa' },
      ],
    },
    {
      id: 'consigna',
      titulo: 'La consigna',
      parte: 'consigna',
      bloques: [
        {
          tipo: 'consigna',
          cuando: 'Con el primer laberinto delante',
          cita: 'laberintos.consigna',
        },
        {
          tipo: 'consigna',
          cuando: 'Al pasar al 2 y al 3, señalando el inicio y la salida',
          cita: 'laberintos.siguiente',
        },
        { tipo: 'silencio', silencio: 'laberintos.frase-4-5' },
      ],
      detalle: {
        titulo: 'Si hay que repetir algo',
        bloques: [
          { tipo: 'cita', cita: 'laberintos.repetir' },
          { tipo: 'cita', cita: 'laberintos.borrar' },
          { tipo: 'silencio', silencio: 'laberintos.levanta' },
          {
            tipo: 'nota',
            texto:
              'Se dice palabra por palabra porque los baremos se obtuvieron así. Si cambias «lo más rápido posible» por «con calma», mides otra cosa y el tiempo ya no se puede comparar.',
          },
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
          figura: 'laberintos-registro',
          pie: 'Ejemplo simulado sobre los laberintos 1, 2 y 3.',
          fuente: cap4('Registro'),
        },
        { tipo: 'cita', cita: 'laberintos.mitad' },
        {
          tipo: 'analogia',
          texto:
            'Es como equivocarte de calle: si te das cuenta en la primera casa y vuelves, no te has perdido. Si ya pasaste la mitad de la cuadra, sí.',
          limite:
            'En la calle nadie mide la cuadra. Aquí hay que comparar lo recorrido con el largo del camino, a ojo y mientras corre el reloj.',
        },
        { tipo: 'cita', cita: 'laberintos.cronometro' },
      ],
      detalle: {
        titulo: '«Toca», y cómo medir la mitad',
        bloques: [
          {
            tipo: 'contradiccion',
            lecturas: [
              {
                texto: 'Se registra también cuántas veces toca las paredes, y el protocolo le da una columna.',
                fuente: {
                  obra: 'manual',
                  capitulo: 2,
                  seccion: 'Descripción de las pruebas',
                  parte: 'Laberintos',
                },
              },
              {
                texto: 'El registro solo pide tres cosas: atraviesa, sin salida y tiempo.',
                fuente: cap4('Registro'),
              },
            ],
            manda:
              'Se anota en su columna, pero no se califica: ninguna tabla de baremos incluye «Toca».',
          },
          { tipo: 'cita', cita: 'laberintos.atraviesa' },
          { tipo: 'silencio', silencio: 'laberintos.medir' },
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
            ['Atraviesa', 'se suma'],
            ['Sin salida', 'se suma'],
            ['Tiempo', 'se promedia, en segundos'],
            ['Laberinto sin resolver', 'no cuenta para nada: ni tiempo ni errores'],
          ],
          fuente: cap4('Calificación'),
        },
        {
          tipo: 'analogia',
          texto:
            'Es como el promedio de notas cuando te retiras de un curso: ese curso no entra, ni con cero ni con lo que llevabas.',
          limite:
            'Retirarse de un curso suele quedar en el historial. Aquí conviene escribir en observaciones qué laberinto se suspendió, porque la puntuación no lo dice.',
        },
        { tipo: 'cita', cita: 'general.redondeo' },
        { tipo: 'silencio', silencio: 'laberintos.medio' },
      ],
      detalle: {
        titulo: 'Del natural al código, por grupo',
        bloques: [
          { tipo: 'cita', cita: 'laberintos.total' },
          { tipo: 'cita', cita: 'laberintos.resueltos' },
          {
            tipo: 'codigos',
            variables: ['laberintos_atravesar', 'laberintos_sin_salida', 'laberintos_tiempo'],
          },
          { tipo: 'silencio', silencio: 'laberintos.ninguno' },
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
            'laberintos.mitad',
            'laberintos.resueltos',
            'laberintos.limite',
            'laberintos.cronometro',
            'laberintos.segundos',
            'laberintos.toca',
            'laberintos.redondeo',
            'laberintos.consigna',
          ],
        },
      ],
    },
    {
      id: 'ejemplo',
      titulo: 'Ejemplo resuelto',
      parte: 'calificacion',
      bloques: [{ tipo: 'ejemplo', caso: 'mateo' }],
    },
  ],
}
