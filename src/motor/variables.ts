/**
 * Las 45 puntuaciones naturales de la hoja de resumen, en su orden y con su rótulo impreso.
 * Los máximos son los del capítulo 4 («Puntuación máxima») o salen de contar el material.
 */

export type Area = 'OM' | 'PFA' | 'DL'

/** La hoja de resumen divide el área dorsolateral en dos secciones, cada una con su subtotal. */
export type Seccion = 'OM' | 'PFA' | 'MT' | 'FE'

export interface DefinicionVariable {
  seccion: Seccion
  /** Número de la subprueba en el manual, del 1 al 15. */
  subprueba: number
  rotulo: string
  /** `null`: sin mínimo. Solo el juego de cartas admite puntuaciones negativas. */
  minimo: number | null
  /** `null`: el manual no fija un máximo. */
  maximo: number | null
  /** 1: enteros. 0.5: medios puntos. `null`: cualquier decimal, que después se redondea. */
  paso: 1 | 0.5 | null
  /** Se mide en segundos. */
  esTiempo: boolean
}

function conteo(
  seccion: Seccion,
  subprueba: number,
  rotulo: string,
  maximo: number | null = null,
): DefinicionVariable {
  return { seccion, subprueba, rotulo, minimo: 0, maximo, paso: 1, esTiempo: false }
}

function tiempo(seccion: Seccion, subprueba: number, rotulo: string): DefinicionVariable {
  return { seccion, subprueba, rotulo, minimo: 0, maximo: null, paso: null, esTiempo: true }
}

export const VARIABLES = {
  laberintos_atravesar: conteo('OM', 1, 'Laberintos. Atravesar'),
  juego_riesgo_pct: {
    ...conteo('OM', 10, 'Juego de cartas. Porcentaje de cartas de riesgo', 100),
    paso: null,
  },
  juego_puntuacion_total: {
    ...conteo('OM', 10, 'Juego de cartas. Puntuación total'),
    minimo: null,
  },
  stroopA_errores_stroop: conteo('OM', 8, 'Stroop forma "A". Errores tipo Stroop', 84),
  stroopA_tiempo: tiempo('OM', 8, 'Stroop forma "A". Tiempo'),
  stroopA_aciertos: conteo('OM', 8, 'Stroop forma "A". Aciertos', 84),
  stroopB_errores_stroop: conteo('OM', 15, 'Stroop forma "B". Errores tipo Stroop', 84),
  stroopB_tiempo: tiempo('OM', 15, 'Stroop forma "B". Tiempo'),
  stroopB_aciertos: conteo('OM', 15, 'Stroop forma "B". Aciertos', 84),
  // Cada error de mantenimiento exige tres aciertos previos: en 64 cartas caben 16.
  cartas_mantenimiento: conteo('OM', 6, 'Clasificación de cartas. Errores de mantenimiento', 16),

  semantica_abstractas: conteo('PFA', 7, 'Clasificación semántica. Número de categorías abstractas'),
  refranes_tiempo: tiempo('PFA', 11, 'Selección de refranes. Tiempo'),
  refranes_aciertos: { ...conteo('PFA', 11, 'Selección de refranes. Aciertos', 5), paso: 0.5 },
  // Cinco ensayos con nueve palabras: no se puede recordar más de 45 por encima de lo predicho.
  metamemoria_neg: conteo('PFA', 13, 'Metamemoria. Errores negativos', 45),
  metamemoria_pos: conteo('PFA', 13, 'Metamemoria. Errores positivos'),

  senalamiento_perseveraciones: conteo('MT', 2, 'Señalamiento autodirigido. Perseveraciones'),
  senalamiento_tiempo: tiempo('MT', 2, 'Señalamiento autodirigido. Tiempo'),
  senalamiento_aciertos: conteo('MT', 2, 'Señalamiento autodirigido. Aciertos', 25),
  resta40_tiempo: tiempo('MT', 4, 'Resta consecutiva "A". 40-3. Tiempo'),
  resta40_aciertos: conteo('MT', 4, 'Resta consecutiva "A". 40-3. Aciertos', 13),
  resta100_tiempo: tiempo('MT', 4, 'Resta consecutiva "B". 100-7. Tiempo'),
  resta100_aciertos: conteo('MT', 4, 'Resta consecutiva "B". 100-7. Aciertos', 14),
  suma_tiempo: tiempo('MT', 5, 'Suma consecutiva. Tiempo'),
  suma_aciertos: conteo('MT', 5, 'Suma consecutiva. Aciertos', 20),
  // «Ensayo # 1» es, en la hoja impresa, el número de ensayo en que se logra la lista 1.
  ordenamiento_1: conteo('MT', 3, 'Ordenamiento alfabético. Ensayo # 1', 5),
  ordenamiento_2: conteo('MT', 3, 'Ordenamiento alfabético. Ensayo # 2', 5),
  ordenamiento_3: conteo('MT', 3, 'Ordenamiento alfabético. Ensayo # 3', 5),
  visoespacial_secuencia_maxima: conteo('MT', 14, 'Memoria de trabajo visoespacial. Secuencia máxima', 4),
  visoespacial_perseveraciones: conteo('MT', 14, 'Memoria de trabajo visoespacial. Perseveraciones'),
  visoespacial_errores_orden: conteo('MT', 14, 'Memoria de trabajo visoespacial. Errores de orden'),

  laberintos_sin_salida: conteo('FE', 1, 'Laberintos. Planeación (sin salida)'),
  laberintos_tiempo: tiempo('FE', 1, 'Laberintos. Tiempo'),
  cartas_aciertos: conteo('FE', 6, 'Clasificación de cartas. Aciertos', 64),
  cartas_perseveraciones: conteo('FE', 6, 'Clasificación de cartas. Perseveraciones', 64),
  cartas_perseveraciones_diferidas: conteo('FE', 6, 'Clasificación de cartas. Perseveraciones diferidas', 64),
  cartas_tiempo: tiempo('FE', 6, 'Clasificación de cartas. Tiempo'),
  semantica_total_categorias: conteo('FE', 7, 'Clasificación semántica. Total de categorías'),
  semantica_promedio_animales: {
    ...conteo('FE', 7, 'Clasificación semántica. Promedio total animales', 30),
    paso: null,
  },
  semantica_puntuacion_total: conteo('FE', 7, 'Clasificación semántica. Puntaje total', 36),
  fluidez_aciertos: conteo('FE', 9, 'Fluidez verbal. Aciertos'),
  fluidez_perseveraciones: conteo('FE', 9, 'Fluidez verbal. Perseveraciones'),
  hanoi3_movimientos: conteo('FE', 12, 'Torre de Hanoi 3 discos. Movimientos'),
  hanoi3_tiempo: tiempo('FE', 12, 'Torre de Hanoi 3 discos. Tiempo'),
  hanoi4_movimientos: conteo('FE', 12, 'Torre de Hanoi 4 discos. Movimientos'),
  hanoi4_tiempo: tiempo('FE', 12, 'Torre de Hanoi 4 discos. Tiempo'),
} satisfies Record<string, DefinicionVariable>

export type Variable = keyof typeof VARIABLES

/** Todas las variables, en el orden de la hoja de resumen. */
export const LISTA_DE_VARIABLES = Object.keys(VARIABLES) as Variable[]

export function esVariable(nombre: string): nombre is Variable {
  return Object.hasOwn(VARIABLES, nombre)
}

/** En estas, 0 no es una cantidad: significa que la lista no se logró en cinco ensayos. */
export function esOrdenamiento(variable: Variable): boolean {
  return variable.startsWith('ordenamiento_')
}

/** Segundos tras los que el manual suspende la tarea (cap. 4, «Tiempo de aplicación»). */
export function limiteDeTiempo(variable: Variable, edad: number): number | null {
  if (!VARIABLES[variable].esTiempo) return null
  switch (variable) {
    case 'laberintos_tiempo':
    case 'hanoi3_tiempo':
      return edad <= 7 ? 300 : 240
    case 'hanoi4_tiempo':
      return 240
    case 'cartas_tiempo':
      return 600
    default:
      return 300
  }
}
