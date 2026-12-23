import type { Ficha, Fuente } from '../tipos'

const cap4 = (parte: string): Fuente => ({
  obra: 'manual',
  capitulo: 4,
  seccion: 'Fluidez verbal',
  parte,
})

export const FICHA_DE_FLUIDEZ: Ficha = {
  subprueba: 'fluidez',
  pantallas: [
    {
      id: 'mide',
      titulo: 'Qué mide',
      parte: 'teoria',
      bloques: [
        { tipo: 'cita', cita: 'fluidez.objetivo' },
        { tipo: 'cita', cita: 'fluidez.evalua' },
        { tipo: 'areas' },
        {
          tipo: 'analogia',
          texto:
            'Es entrar en un almacén oscuro con una linterna y un minuto. No basta con que haya muchas cajas: hay que saber buscarlas, pasar a otro pasillo cuando uno se acaba y recordar cuáles ya sacaste.',
          limite:
            'En el almacén, la caja que sacas ya no está. En la memoria, la palabra que acabas de decir es la que más fácil vuelve.',
        },
      ],
      detalle: {
        titulo: 'Lo que dice el capítulo 2',
        bloques: [
          { tipo: 'cita', cita: 'fluidez.broca' },
          { tipo: 'cita', cita: 'fluidez.sensibilidad' },
          { tipo: 'cita', cita: 'fluidez.ninos' },
          {
            tipo: 'nota',
            texto:
              'Que una tarea active una zona no significa que una puntuación baja la señale. También puede bajar por otras razones, como la escolaridad o que el español no sea su primera lengua.',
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
            ['Tiempo', 'un minuto'],
            ['Puntuación máxima', 'el manual no fija ninguna'],
          ],
          fuente: cap4('Tiempo de aplicación y Calificación'),
        },
        { tipo: 'cita', cita: 'fluidez.limite' },
        { tipo: 'silencio', silencio: 'fluidez.se-calla' },
      ],
    },
    {
      id: 'mesa',
      titulo: 'La mesa',
      parte: 'consigna',
      bloques: [
        { tipo: 'cita', cita: 'fluidez.material' },
        {
          tipo: 'nota',
          texto:
            'Es la subprueba con menos material y con más prisa. Ten el lápiz en la mano y la hoja lista antes de decir la consigna: la persona empieza en cuanto dices «Comience».',
        },
        { tipo: 'silencio', silencio: 'fluidez.mesa' },
      ],
    },
    {
      id: 'consigna',
      titulo: 'La consigna',
      parte: 'consigna',
      bloques: [
        { tipo: 'consigna', cuando: 'Con el cronómetro listo', cita: 'fluidez.consigna' },
        {
          tipo: 'nota',
          texto:
            'Tiene cuatro condiciones: que sean verbos, todos los posibles, en un minuto y en infinitivo. Con niñas y niños ayuda mucho el «o acciones»: «verbo» puede ser una palabra que todavía no manejan.',
        },
        { tipo: 'silencio', silencio: 'fluidez.ejemplos' },
      ],
    },
    {
      id: 'registro',
      titulo: 'Qué se anota',
      parte: 'calificacion',
      bloques: [
        {
          tipo: 'figura',
          figura: 'fluidez-hoja',
          pie: 'Una línea por palabra. El protocolo trae cuarenta.',
          fuente: { obra: 'protocolo', seccion: 'subprueba 9' },
        },
        { tipo: 'cita', cita: 'fluidez.registro' },
        {
          tipo: 'nota',
          texto:
            'Escribe abreviado y completa al terminar. Las letras P e I de esta aplicación son una ayuda para marcar perseveraciones e intrusiones: el protocolo no trae ninguna señal para eso.',
        },
      ],
    },
    {
      id: 'calificacion',
      titulo: 'Cómo se cuenta',
      parte: 'calificacion',
      bloques: [
        { tipo: 'cita', cita: 'fluidez.aciertos' },
        { tipo: 'cita', cita: 'fluidez.intrusiones' },
        { tipo: 'cita', cita: 'fluidez.perseveraciones' },
        {
          tipo: 'figura',
          figura: 'fluidez-edades',
          pie: 'Las mismas palabras a los 7 y a los 12 años. Solo cambia qué hacer con las que no están en infinitivo.',
          fuente: cap4('Calificación, aciertos'),
        },
      ],
      detalle: {
        titulo: 'Los niños de 6 a 9 años, los casos dudosos y los códigos',
        bloques: [
          { tipo: 'cita', cita: 'fluidez.contexto' },
          { tipo: 'silencio', silencio: 'fluidez.conjugados' },
          { tipo: 'silencio', silencio: 'fluidez.tres-veces' },
          { tipo: 'silencio', silencio: 'fluidez.mismo-verbo' },
          { tipo: 'codigos', variables: ['fluidez_perseveraciones', 'fluidez_aciertos'] },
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
            'fluidez.limite',
            'fluidez.registro',
            'fluidez.contexto',
            'fluidez.perseveraciones',
            'fluidez.intrusiones',
            'fluidez.aciertos',
            'fluidez.consigna',
          ],
        },
      ],
    },
    {
      id: 'ejemplo',
      titulo: 'Ejemplo resuelto',
      parte: 'calificacion',
      bloques: [{ tipo: 'ejemplo', caso: 'simon' }],
    },
  ],
}
