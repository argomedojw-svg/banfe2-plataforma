import type { Variable } from '../../src/motor'

/**
 * Lo que el manual suma en su hoja de resumen calificada (figura 4-1). Copiado a mano del
 * manual: sirve para comparar, no para calcular.
 */
export const FIGURA_4_1: Record<Variable, number> = {
  laberintos_atravesar: 1,
  juego_riesgo_pct: 5,
  juego_puntuacion_total: 4,
  stroopA_errores_stroop: 1,
  stroopA_tiempo: 5,
  stroopA_aciertos: 81,
  stroopB_errores_stroop: 2,
  stroopB_tiempo: 5,
  stroopB_aciertos: 84,
  cartas_mantenimiento: 5,

  semantica_abstractas: 3,
  refranes_tiempo: 4,
  refranes_aciertos: 4,
  metamemoria_neg: 5,
  metamemoria_pos: 2,

  senalamiento_perseveraciones: 1,
  senalamiento_tiempo: 5,
  senalamiento_aciertos: 19,
  resta40_tiempo: 2,
  resta40_aciertos: 11,
  resta100_tiempo: 5,
  resta100_aciertos: 12,
  suma_tiempo: 5,
  suma_aciertos: 20,
  ordenamiento_1: 1,
  ordenamiento_2: 0,
  ordenamiento_3: 0,
  visoespacial_secuencia_maxima: 1,
  visoespacial_perseveraciones: 1,
  visoespacial_errores_orden: 4,

  laberintos_sin_salida: 1,
  laberintos_tiempo: 3,
  cartas_aciertos: 19,
  cartas_perseveraciones: 1,
  cartas_perseveraciones_diferidas: 2,
  cartas_tiempo: 5,
  semantica_total_categorias: 3,
  semantica_promedio_animales: 4,
  semantica_puntuacion_total: 3,
  fluidez_aciertos: 2,
  fluidez_perseveraciones: 2,
  hanoi3_movimientos: 5,
  hanoi3_tiempo: 5,
  hanoi4_movimientos: 5,
  hanoi4_tiempo: 5,
}

export const SUBTOTALES_4_1 = { OM: 193, PFA: 18, MT: 87, FE: 65 }
