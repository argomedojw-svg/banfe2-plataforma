import type { Cita } from '../tipos'

export const CITAS_GENERALES = {
  'general.redondeo': {
    texto:
      'Cuando una puntuación natural obtenida sea menor a 0.5 debe redondearse la calificación anotando la inferior, mientras que si la puntuación es mayor a 0.5 se debe anotar la puntuación superior',
    fuente: { obra: 'manual', capitulo: 4, seccion: 'Cálculo de puntuaciones naturales' },
  },
} as const satisfies Record<string, Cita>
