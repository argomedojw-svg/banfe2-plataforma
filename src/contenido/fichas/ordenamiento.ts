import type { Ficha, Fuente } from '../tipos'

const cap4 = (parte: string): Fuente => ({
  obra: 'manual',
  capitulo: 4,
  seccion: 'Ordenamiento alfabético de palabras',
  parte,
})

export const FICHA_DE_ORDENAMIENTO: Ficha = {
  subprueba: 'ordenamiento',
  pantallas: [
    {
      id: 'mide',
      titulo: 'Qué mide',
      parte: 'teoria',
      bloques: [
        { tipo: 'cita', cita: 'ordenamiento.objetivo' },
        { tipo: 'areas' },
        {
          tipo: 'analogia',
          texto:
            'Repetir una lista es guardar cajas en un armario. Ordenarla es sacarlas, moverlas y volver a guardarlas sin que se caiga ninguna, y todo dentro del armario.',
          limite:
            'Las cajas siguen ahí aunque te distraigas. Una palabra que no se repasa en la memoria se pierde en segundos.',
        },
      ],
      detalle: {
        titulo: 'Lo que dice el capítulo 2',
        bloques: [
          { tipo: 'cita', cita: 'ordenamiento.mas-que-retener' },
          { tipo: 'cita', cita: 'ordenamiento.administrador' },
          {
            tipo: 'nota',
            texto:
              '«Administrador central» es el nombre de la parte de la memoria de trabajo que no guarda, sino que decide qué hacer con lo guardado. Aquí es la que ordena.',
          },
        ],
      },
    },
    {
      id: 'quien',
      titulo: 'A quién y qué listas',
      parte: 'teoria',
      bloques: [
        {
          tipo: 'datos',
          filas: [
            ['6 y 7 años', 'no se aplica'],
            ['8 y 9 años', 'listas 1 y 2'],
            ['31 a 55 años, escolaridad 4 a 9', 'listas 1 y 2'],
            ['Los demás grupos', 'listas 1, 2 y 3'],
          ],
          fuente: cap4('Instrucciones'),
        },
        { tipo: 'cita', cita: 'ordenamiento.sin-limite' },
      ],
      detalle: {
        titulo: 'El texto del manual',
        bloques: [{ tipo: 'cita', cita: 'ordenamiento.a-quien' }],
      },
    },
    {
      id: 'mesa',
      titulo: 'La mesa',
      parte: 'consigna',
      bloques: [
        { tipo: 'cita', cita: 'ordenamiento.material' },
        {
          tipo: 'figura',
          figura: 'listas-de-palabras',
          pie: 'Las tres listas en el orden en que se leen. El número es el lugar que les toca en el alfabeto.',
          fuente: { obra: 'protocolo', seccion: 'página de Ordenamiento alfabético' },
        },
        { tipo: 'silencio', silencio: 'ordenamiento.mesa' },
      ],
    },
    {
      id: 'consigna',
      titulo: 'La consigna',
      parte: 'consigna',
      bloques: [
        {
          tipo: 'consigna',
          cuando: 'Antes de leer cada lista',
          cita: 'ordenamiento.consigna',
        },
        { tipo: 'cita', cita: 'ordenamiento.cinco-ensayos' },
        { tipo: 'cita', cita: 'ordenamiento.mismo-orden' },
        { tipo: 'cita', cita: 'ordenamiento.todas' },
      ],
      detalle: {
        titulo: 'Lo que hay que resolver por cuenta propia',
        bloques: [
          { tipo: 'silencio', silencio: 'ordenamiento.lista-3' },
          { tipo: 'silencio', silencio: 'ordenamiento.ritmo' },
          { tipo: 'silencio', silencio: 'ordenamiento.avisar' },
        ],
      },
    },
    {
      id: 'registro',
      titulo: 'Qué se anota',
      parte: 'calificacion',
      bloques: [
        { tipo: 'cita', cita: 'ordenamiento.registro' },
        {
          tipo: 'figura',
          figura: 'ordenamiento-ejemplo',
          pie: 'El ejemplo del manual, con «Carro» en el lugar 3 en los ensayos 3 y 4.',
          fuente: cap4('Registro'),
        },
        { tipo: 'cita', cita: 'ordenamiento.en-blanco' },
      ],
      detalle: {
        titulo: 'Una errata en la tabla del ejemplo',
        bloques: [
          {
            tipo: 'contradiccion',
            lecturas: [
              {
                texto: 'La tabla impresa pone un 2 a «Carro» y otro a «Bata» en los ensayos 3 y 4. Falta el 3.',
                fuente: cap4('Registro'),
              },
              {
                texto: 'El texto cuenta dos errores de orden en total y da por buena la lista del ensayo 4.',
                fuente: cap4('Calificación'),
              },
            ],
            manda:
              'el texto. Solo cuadra si «Carro» fue la tercera palabra en esos dos ensayos, y así se dibuja aquí.',
          },
          { tipo: 'cita', cita: 'ordenamiento.ejemplo' },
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
            ['Número de ensayo', 'en el que la logró; 0 si no la logró'],
            ['Error de orden', 'va antes que la palabra anterior'],
            ['Intrusión', 'no está en la lista'],
            ['Perseveración', 'repetida en el ensayo, o una intrusión que vuelve'],
          ],
          fuente: cap4('Calificación'),
        },
        {
          tipo: 'analogia',
          texto:
            'Una intrusión es como un invitado que no estaba en la lista. La primera vez es una sorpresa; si vuelve a la fiesta siguiente, ya no lo es: es que alguien insiste en traerlo.',
          limite:
            'Aquí nadie lo trae a propósito. Que la palabra vuelva dice que cuesta soltarla, no que haya intención.',
        },
      ],
      detalle: {
        titulo: 'Los casos dudosos, y los códigos por grupo',
        bloques: [
          { tipo: 'cita', cita: 'ordenamiento.perseveraciones' },
          { tipo: 'cita', cita: 'ordenamiento.orden' },
          { tipo: 'silencio', silencio: 'ordenamiento.exacta' },
          { tipo: 'silencio', silencio: 'ordenamiento.fuera-de-sitio' },
          {
            tipo: 'codigos',
            variables: ['ordenamiento_1', 'ordenamiento_2', 'ordenamiento_3'],
          },
          {
            tipo: 'resumen',
            texto: 'Solo el número de ensayo pasa a la hoja de resumen. Un 0 se codifica como 0.',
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
            'ordenamiento.listas',
            'ordenamiento.perseveracion',
            'ordenamiento.intrusion',
            'ordenamiento.orden',
            'ordenamiento.ensayo',
            'ordenamiento.en-blanco',
            'ordenamiento.todas',
            'ordenamiento.mismo-orden',
            'ordenamiento.registro',
          ],
        },
      ],
    },
    {
      id: 'ejemplo',
      titulo: 'Ejemplo resuelto',
      parte: 'calificacion',
      bloques: [{ tipo: 'ejemplo', caso: 'bruno' }],
    },
  ],
}
