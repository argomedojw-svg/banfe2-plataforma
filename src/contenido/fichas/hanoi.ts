import type { Ficha, Fuente } from '../tipos'

const cap4 = (parte: string): Fuente => ({
  obra: 'manual',
  capitulo: 4,
  seccion: 'Torre de Hanoi',
  parte,
})
const cap2: Fuente = {
  obra: 'manual',
  capitulo: 2,
  seccion: 'Descripción de las pruebas',
  parte: 'Torre de Hanoi',
}
const protocolo: Fuente = { obra: 'protocolo', seccion: 'subprueba 12' }

export const FICHA_DE_HANOI: Ficha = {
  subprueba: 'hanoi',
  pantallas: [
    {
      id: 'mide',
      titulo: 'Qué mide',
      parte: 'teoria',
      bloques: [
        { tipo: 'cita', cita: 'hanoi.objetivo' },
        { tipo: 'areas' },
        {
          tipo: 'analogia',
          texto:
            'Es una mudanza con un solo pasillo. Para sacar el ropero hay que dejar antes la silla en un cuarto que no es el suyo. Parece un retroceso, y es la única forma de avanzar.',
          limite:
            'En una mudanza puedes pedir ayuda o desarmar el ropero. Aquí las reglas no se negocian, y se puede demostrar cuántos pasos hacen falta como mínimo.',
        },
      ],
      detalle: {
        titulo: 'Lo que dice el capítulo 2',
        bloques: [
          { tipo: 'cita', cita: 'hanoi.estima' },
          { tipo: 'cita', cita: 'hanoi.meta' },
          { tipo: 'cita', cita: 'hanoi.submetas' },
          {
            tipo: 'nota',
            texto:
              'Una submeta es un paso intermedio que todavía no es la meta: «primero libero el disco grande». Quien no la mantiene mueve discos sin rumbo, aunque respete todas las reglas.',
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
            ['Tres discos', 'desde los 6 años'],
            ['Cuatro discos', 'desde los 10 años'],
            ['6 y 7 años', 'se suspende a los 5 minutos'],
            ['Desde los 8 años', 'se suspende a los 4 minutos'],
          ],
          fuente: cap4('Tiempo de aplicación e Instrucciones'),
        },
        {
          tipo: 'contradiccion',
          lecturas: [
            {
              texto: 'Los cuatro minutos son «de la segunda tarea».',
              fuente: cap4('Tiempo de aplicación'),
            },
            { texto: '«4 minutos ≥ 8», sin distinguir la tarea.', fuente: protocolo },
          ],
          manda:
            'cuatro minutos en cada tarea. Con 8 y 9 años solo se aplica la primera: si el límite fuera de la segunda, no tendrían ninguno.',
        },
      ],
      detalle: {
        titulo: 'El texto del manual y lo que no resuelve',
        bloques: [
          { tipo: 'cita', cita: 'hanoi.edad' },
          { tipo: 'cita', cita: 'hanoi.limite' },
          { tipo: 'silencio', silencio: 'hanoi.siguiente' },
        ],
      },
    },
    {
      id: 'mesa',
      titulo: 'La mesa',
      parte: 'consigna',
      bloques: [
        { tipo: 'cita', cita: 'hanoi.colocacion' },
        {
          tipo: 'figura',
          figura: 'hanoi-inicio-fin',
          pie: 'La primera tarea vista por la persona. Desde tu silla empieza a la derecha y termina a la izquierda.',
          fuente: cap4('Instrucciones, esquema'),
        },
        { tipo: 'silencio', silencio: 'hanoi.mesa' },
      ],
      detalle: {
        titulo: 'El material, en palabras del manual',
        bloques: [
          { tipo: 'cita', cita: 'hanoi.material' },
          { tipo: 'cita', cita: 'hanoi.base' },
        ],
      },
    },
    {
      id: 'consigna',
      titulo: 'La consigna',
      parte: 'consigna',
      bloques: [
        { tipo: 'consigna', cuando: 'Con la torre de tres delante', cita: 'hanoi.consigna' },
        { tipo: 'consigna', cuando: 'Con la de cuatro ya colocada', cita: 'hanoi.consigna-4' },
        { tipo: 'silencio', silencio: 'hanoi.incumple' },
      ],
      detalle: {
        titulo: 'Si se pide hacerlo en pocos movimientos: el manual se contradice',
        bloques: [
          {
            tipo: 'contradiccion',
            lecturas: [
              { texto: 'La instrucción termina pidiendo que sean pocos movimientos.', fuente: cap2 },
              { texto: 'La consigna no pide que sean pocos.', fuente: cap4('Instrucciones') },
            ],
            manda:
              'la del capítulo 4, que es la que da la aplicación paso a paso. No agregues la frase: con otra consigna ya no es la misma tarea.',
          },
          { tipo: 'cita', cita: 'hanoi.menor-numero' },
          { tipo: 'cita', cita: 'hanoi.antes-de-otra' },
        ],
      },
    },
    {
      id: 'registro',
      titulo: 'Qué se anota',
      parte: 'calificacion',
      bloques: [
        { tipo: 'cita', cita: 'hanoi.registro' },
        {
          tipo: 'figura',
          figura: 'hanoi-errores',
          pie: 'Los dos tipos de error que define el manual.',
          fuente: cap4('Calificación, errores tipo 1 y tipo 2'),
        },
        { tipo: 'silencio', silencio: 'hanoi.deshacer' },
      ],
      detalle: {
        titulo: 'Contar en vivo, y el error que no tiene nombre',
        bloques: [
          { tipo: 'silencio', silencio: 'hanoi.contar' },
          { tipo: 'cita', cita: 'hanoi.restricciones' },
          { tipo: 'silencio', silencio: 'hanoi.en-la-mano' },
        ],
      },
    },
    {
      id: 'calificacion',
      titulo: 'Movimientos y tiempo',
      parte: 'calificacion',
      bloques: [
        { tipo: 'cita', cita: 'hanoi.movimientos' },
        {
          tipo: 'contradiccion',
          lecturas: [
            {
              texto: 'Con cuatro discos, el mínimo «es de 14 movimientos».',
              fuente: cap4('Calificación, movimientos'),
            },
            { texto: '«Mínimo 14».', fuente: protocolo },
          ],
          manda:
            '15. Aquí el material coincide, pero la matemática no: con 14 movimientos permitidos la torre queda sin terminar. Si anotas 14, vuelve a contar.',
        },
        {
          tipo: 'nota',
          texto:
            'Por qué son 15: para mover el disco grande hay que llevar los otros tres al poste del medio, que son 7 movimientos. Luego el grande, 1. Y otra vez los tres encima, 7 más. Con tres discos pasa lo mismo: 3 + 1 + 3 = 7.',
        },
      ],
      detalle: {
        titulo: 'Los siete movimientos, el tiempo y los códigos por grupo',
        bloques: [
          { tipo: 'cita', cita: 'hanoi.minimo' },
          {
            tipo: 'figura',
            figura: 'hanoi-minimo',
            pie: 'La torre de tres resuelta en siete movimientos. El primero va al poste de la meta, no al del medio.',
            fuente: cap4('Calificación, movimientos'),
          },
          { tipo: 'cita', cita: 'hanoi.tiempo' },
          { tipo: 'silencio', silencio: 'hanoi.suspendida' },
          {
            tipo: 'codigos',
            variables: ['hanoi3_movimientos', 'hanoi3_tiempo', 'hanoi4_movimientos', 'hanoi4_tiempo'],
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
            'hanoi.colocacion',
            'hanoi.consigna',
            'hanoi.consigna-4',
            'hanoi.movimientos',
            'hanoi.tipo-1',
            'hanoi.tipo-2',
            'hanoi.limite',
            'hanoi.edad',
            'hanoi.tiempo',
            'hanoi.minimo',
          ],
        },
      ],
    },
    {
      id: 'ejemplo',
      titulo: 'Ejemplo resuelto',
      parte: 'calificacion',
      bloques: [{ tipo: 'ejemplo', caso: 'martin' }],
    },
  ],
}
