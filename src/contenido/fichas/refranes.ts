import type { Ficha, Fuente } from '../tipos'

const cap4 = (parte: string): Fuente => ({
  obra: 'manual',
  capitulo: 4,
  seccion: 'Selección de refranes',
  parte,
})

export const FICHA_DE_REFRANES: Ficha = {
  subprueba: 'refranes',
  pantallas: [
    {
      id: 'mide',
      titulo: 'Qué mide',
      parte: 'teoria',
      bloques: [
        { tipo: 'cita', cita: 'refranes.objetivo' },
        { tipo: 'areas' },
        {
          tipo: 'analogia',
          texto:
            'Un refrán es un sobre con una carta dentro. Leer las palabras es leer el sobre; entenderlo es abrirlo. La golondrina y el verano son el sobre: la carta habla de no exagerar por una sola señal.',
          limite:
            'La carta está escrita y es una sola. El significado de un refrán no está en ningún papel: se construye comparando, y depende de haberlo oído antes.',
        },
      ],
      detalle: {
        titulo: 'Lo que dice el capítulo 2',
        bloques: [
          { tipo: 'cita', cita: 'refranes.estima' },
          { tipo: 'cita', cita: 'refranes.implicito' },
          { tipo: 'cita', cita: 'refranes.anteriores' },
          {
            tipo: 'nota',
            texto:
              'Elegir entre tres opciones no es lo mismo que explicar el refrán con palabras propias. Aquí se mide si reconoce el sentido figurado, no si sabe expresarlo.',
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
            ['6 a 9 años', 'no se aplica'],
            ['Desde los 10 años', 'los cinco refranes'],
            ['Tiempo', 'se suspende a los 5 minutos'],
            ['Puntuación máxima', '5'],
          ],
          fuente: cap4('Tiempo de aplicación, Puntuación máxima e Instrucciones'),
        },
        { tipo: 'silencio', silencio: 'refranes.suspendido' },
      ],
      detalle: {
        titulo: 'El texto del manual',
        bloques: [
          { tipo: 'cita', cita: 'refranes.edad' },
          { tipo: 'cita', cita: 'refranes.limite' },
          { tipo: 'cita', cita: 'refranes.maximo' },
        ],
      },
    },
    {
      id: 'mesa',
      titulo: 'La mesa',
      parte: 'consigna',
      bloques: [
        { tipo: 'cita', cita: 'refranes.material' },
        { tipo: 'cita', cita: 'refranes.hoja' },
        { tipo: 'silencio', silencio: 'refranes.mesa' },
      ],
    },
    {
      id: 'consigna',
      titulo: 'La consigna',
      parte: 'consigna',
      bloques: [
        { tipo: 'consigna', cuando: 'Con la hoja delante', cita: 'refranes.consigna' },
        { tipo: 'cita', cita: 'refranes.leer' },
        {
          tipo: 'nota',
          texto:
            'Pide dos cosas: leer en voz alta y elegir. Oírle leer te dice si leyó bien; sin eso no sabrás si falló al interpretar o al leer.',
        },
      ],
      detalle: {
        titulo: 'Lo que hay que resolver por cuenta propia',
        bloques: [
          { tipo: 'silencio', silencio: 'refranes.pregunta' },
          { tipo: 'silencio', silencio: 'refranes.explica' },
          { tipo: 'silencio', silencio: 'refranes.otra-version' },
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
          figura: 'refranes-hoja',
          pie: 'Los cinco refranes del protocolo, con sus tres opciones.',
          fuente: { obra: 'protocolo', seccion: 'subprueba 11' },
        },
        { tipo: 'cita', cita: 'refranes.registro' },
        { tipo: 'silencio', silencio: 'refranes.cambia' },
      ],
    },
    {
      id: 'calificacion',
      titulo: 'Cuánto vale cada letra',
      parte: 'calificacion',
      bloques: [
        {
          tipo: 'figura',
          figura: 'refranes-puntos',
          pie: 'Las dos tablas del manual, juntas. El segundo no tiene cercana y el quinto tiene dos correctas.',
          fuente: cap4('Calificación, aciertos'),
        },
        { tipo: 'cita', cita: 'refranes.correctas' },
        { tipo: 'cita', cita: 'refranes.cercanas' },
        {
          tipo: 'nota',
          texto:
            'La opción cercana suele quedarse en la mitad del camino: entiende de qué habla el refrán, pero no lo que aconseja. Por eso vale la mitad.',
        },
      ],
      detalle: {
        titulo: 'El tiempo, el medio punto y los códigos por grupo',
        bloques: [
          { tipo: 'cita', cita: 'refranes.tiempo' },
          { tipo: 'cita', cita: 'general.redondeo' },
          {
            tipo: 'nota',
            texto:
              'Los aciertos se suman tal cual al área prefrontal anterior, que se mueve mucho con cada punto. Un 3.5 que sube o baja cambia varios puntos normalizados: decide la regla antes de ver el resultado.',
          },
          { tipo: 'codigos', variables: ['refranes_aciertos', 'refranes_tiempo'] },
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
            'refranes.sin-cercana',
            'refranes.dos-correctas',
            'refranes.cercanas',
            'refranes.correctas',
            'refranes.registro',
            'refranes.voz-alta',
            'refranes.leer',
            'refranes.limite',
            'refranes.redondeo',
          ],
        },
      ],
    },
    {
      id: 'ejemplo',
      titulo: 'Ejemplo resuelto',
      parte: 'calificacion',
      bloques: [{ tipo: 'ejemplo', caso: 'ximena' }],
    },
  ],
}
