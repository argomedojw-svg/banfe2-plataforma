import type { Ficha, Fuente } from '../tipos'

const cap4 = (parte: string): Fuente => ({
  obra: 'manual',
  capitulo: 4,
  seccion: 'Clasificaciones semánticas',
  parte,
})

export const FICHA_DE_SEMANTICAS: Ficha = {
  subprueba: 'semanticas',
  pantallas: [
    {
      id: 'mide',
      titulo: 'Qué mide',
      parte: 'teoria',
      bloques: [
        { tipo: 'cita', cita: 'semanticas.objetivo' },
        { tipo: 'areas' },
        {
          tipo: 'analogia',
          texto:
            'Es ordenar el mismo cajón de ropa varias veces: por color, por uso, por temporada. Las prendas no cambian; cambia la pregunta con la que las miras.',
          limite:
            'En el cajón, cada prenda acaba en un solo montón. Aquí un animal puede estar en tantos grupos como criterios se te ocurran.',
        },
      ],
      detalle: {
        titulo: 'Lo que dice el capítulo 2',
        bloques: [
          { tipo: 'cita', cita: 'semanticas.dos-capacidades' },
          { tipo: 'cita', cita: 'semanticas.requiere' },
          { tipo: 'cita', cita: 'semanticas.area-10' },
          {
            tipo: 'nota',
            texto:
              'Por eso reparte sus puntos entre dos áreas: cuántas categorías abstractas da va a la prefrontal anterior; cuánto produce, a la dorsolateral. Son dos preguntas distintas sobre la misma hoja.',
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
            ['Edad', 'todos los grupos, desde los 6 años'],
            ['Tiempo', '5 minutos completos'],
            ['Puntuación máxima', '36: doce grupos de tres puntos'],
          ],
          fuente: cap4('Tiempo de aplicación, Instrucciones y Calificación'),
        },
        { tipo: 'cita', cita: 'semanticas.edad' },
      ],
      detalle: {
        titulo: 'El texto del manual',
        bloques: [
          { tipo: 'cita', cita: 'semanticas.limite' },
          { tipo: 'silencio', silencio: 'semanticas.a-medias' },
        ],
      },
    },
    {
      id: 'mesa',
      titulo: 'La mesa',
      parte: 'consigna',
      bloques: [
        { tipo: 'cita', cita: 'semanticas.material' },
        {
          tipo: 'figura',
          figura: 'lamina-3',
          pie: 'La lámina 3, con sus 30 animales. Es la única que se usa en esta subprueba.',
          fuente: { obra: 'láminas', seccion: 'lámina 3' },
        },
        { tipo: 'silencio', silencio: 'semanticas.mesa' },
      ],
    },
    {
      id: 'consigna',
      titulo: 'La consigna',
      parte: 'consigna',
      bloques: [
        { tipo: 'consigna', cuando: 'Con la lámina en la mesa', cita: 'semanticas.consigna' },
        {
          tipo: 'consigna',
          cuando: 'Si queda tiempo y no genera más',
          cita: 'semanticas.pregunta',
        },
        {
          tipo: 'nota',
          texto:
            'Pide tres cosas a la vez: decir el criterio, decir los animales y seguir buscando. No menciona que haya criterios mejores que otros, y tú tampoco debes hacerlo.',
        },
      ],
      detalle: {
        titulo: 'Lo que hay que resolver por cuenta propia',
        bloques: [
          { tipo: 'silencio', silencio: 'semanticas.insistir' },
          { tipo: 'silencio', silencio: 'semanticas.no-esta' },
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
          figura: 'semanticas-hoja',
          pie: 'Una columna por grupo. El protocolo trae doce, con diez líneas cada una.',
          fuente: { obra: 'protocolo', seccion: 'subprueba 7' },
        },
        { tipo: 'cita', cita: 'semanticas.registro' },
        {
          tipo: 'nota',
          texto:
            'Escribe el criterio con las palabras de la persona. De «son peligrosos» a «depredadores» cambia el tipo de categoría, y con él los puntos.',
        },
      ],
    },
    {
      id: 'tipos',
      titulo: 'Los tres tipos',
      parte: 'calificacion',
      bloques: [
        { tipo: 'cita', cita: 'semanticas.concreta' },
        { tipo: 'cita', cita: 'semanticas.funcional' },
        { tipo: 'cita', cita: 'semanticas.abstracta' },
        {
          tipo: 'nota',
          texto:
            'El mismo grupo puede decirse de tres maneras: «tienen alas» es concreta; «vuelan», funcional; «aves», abstracta. El tipo lo da cómo lo dice, no qué animales junta.',
        },
        { tipo: 'cita', cita: 'semanticas.puntos' },
      ],
      detalle: {
        titulo: 'Los criterios dudosos',
        bloques: [
          { tipo: 'silencio', silencio: 'semanticas.sin-ejemplo' },
          { tipo: 'silencio', silencio: 'semanticas.personal' },
          { tipo: 'silencio', silencio: 'semanticas.sinonimas' },
        ],
      },
    },
    {
      id: 'calificacion',
      titulo: 'Qué grupos cuentan',
      parte: 'calificacion',
      bloques: [
        {
          tipo: 'figura',
          figura: 'semanticas-repetida',
          pie: 'El ejemplo del manual: «Animales grandes» en los grupos 1 y 4 es una sola concreta, con seis animales.',
          fuente: cap4('Calificación'),
        },
        { tipo: 'cita', cita: 'semanticas.repetida' },
        { tipo: 'cita', cita: 'semanticas.dos' },
        { tipo: 'cita', cita: 'semanticas.corresponde' },
        { tipo: 'cita', cita: 'semanticas.promedio' },
      ],
      detalle: {
        titulo: 'El cuadro, los promedios y los códigos por grupo',
        bloques: [
          { tipo: 'cita', cita: 'semanticas.cuadro' },
          { tipo: 'cita', cita: 'semanticas.promedio-por-tipo' },
          {
            tipo: 'nota',
            texto:
              'El promedio total no es el promedio de los tres promedios. Con una concreta de seis animales y tres abstractas de dos, son 12 entre 4: tres. Promediando 6 y 2 saldría cuatro.',
          },
          { tipo: 'silencio', silencio: 'semanticas.mismo-animal' },
          { tipo: 'silencio', silencio: 'semanticas.medio' },
          {
            tipo: 'codigos',
            variables: [
              'semantica_abstractas',
              'semantica_total_categorias',
              'semantica_promedio_animales',
              'semantica_puntuacion_total',
            ],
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
            'semanticas.funcional',
            'semanticas.concreta',
            'semanticas.abstracta',
            'semanticas.repetida',
            'semanticas.dos',
            'semanticas.corresponde',
            'semanticas.promedio',
            'semanticas.pregunta',
            'semanticas.consigna',
            'semanticas.edad',
          ],
        },
      ],
    },
    {
      id: 'ejemplo',
      titulo: 'Ejemplo resuelto',
      parte: 'calificacion',
      bloques: [{ tipo: 'ejemplo', caso: 'leo' }],
    },
  ],
}
