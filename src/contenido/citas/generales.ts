import type { Cita } from '../tipos'

export const CITAS_GENERALES = {
  'general.redondeo': {
    texto:
      'Cuando una puntuación natural obtenida sea menor a 0.5 debe redondearse la calificación anotando la inferior, mientras que si la puntuación es mayor a 0.5 se debe anotar la puntuación superior',
    fuente: { obra: 'manual', capitulo: 4, seccion: 'Cálculo de puntuaciones naturales' },
  },
  'general.codificar': {
    texto:
      'primero se debe tener en cuenta la edad y escolaridad de la persona para identificar la Tabla de Puntuación Codificada adecuada',
    fuente: { obra: 'manual', capitulo: 4, seccion: 'Cálculo de puntuaciones naturales' },
  },
  'general.directas': {
    texto:
      'En la hoja de resumen anexa al protocolo se indican qué puntuaciones de las subpruebas deben codificarse.',
    fuente: { obra: 'manual', capitulo: 4, seccion: 'Cálculo de puntuaciones naturales' },
  },
} as const satisfies Record<string, Cita>
