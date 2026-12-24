import type { Naturales } from './entrada'
import { limiteDeTiempo, VARIABLES, type Variable } from './variables'

export interface Problema {
  /** `imposible` no se califica. `improbable` se califica y se avisa. */
  gravedad: 'imposible' | 'improbable'
  texto: string
  fuente: string
}

export interface Incoherencia {
  variables: Variable[]
  texto: string
  fuente: string
}

/**
 * Extremos de la puntuación del juego con 54 casillas y la secuencia de castigos de los
 * datos. Una prueba los recalcula.
 */
export const EXTREMOS_DEL_JUEGO = { min: -35, max: 72 }

const COLUMNAS_SEMANTICAS = 12

const imposible = (texto: string, fuente: string): Problema => ({
  gravedad: 'imposible',
  texto,
  fuente,
})

const improbable = (texto: string, fuente: string): Problema => ({
  gravedad: 'improbable',
  texto,
  fuente,
})

const REGLA_PROPIA = 'Regla de la aplicación'

function revisarDominio(variable: Variable, valor: number): Problema | null {
  const { subprueba, minimo, maximo, paso, esTiempo } = VARIABLES[variable]
  const manual = `Manual, cap. 4, subprueba ${subprueba}`
  if (!Number.isFinite(valor)) return imposible('No es un número', REGLA_PROPIA)
  if (esTiempo && valor <= 0) return imposible('El tiempo debe ser mayor que 0', REGLA_PROPIA)
  if (minimo !== null && valor < minimo) {
    return imposible(`No puede ser menor que ${minimo}`, REGLA_PROPIA)
  }
  if (maximo !== null && valor > maximo) return imposible(`No puede pasar de ${maximo}`, manual)
  if (paso === 1 && !Number.isInteger(valor)) {
    return imposible('Es un conteo: no admite decimales', REGLA_PROPIA)
  }
  if (paso === 0.5 && !Number.isInteger(valor * 2)) {
    return imposible('Va de medio en medio punto: cada refrán vale 1, 0.5 o 0', manual)
  }
  return null
}

/** Revisa una puntuación por separado. */
export function revisarNatural(variable: Variable, valor: number, edad: number): Problema[] {
  const fuera = revisarDominio(variable, valor)
  if (fuera) return [fuera]

  const problemas: Problema[] = []
  const limite = limiteDeTiempo(variable, edad)
  if (limite !== null && valor > limite) {
    problemas.push(
      improbable(
        `Pasa del tiempo límite de la tarea a esta edad (${limite} s)`,
        'Manual, cap. 4, «Tiempo de aplicación» de la subprueba',
      ),
    )
  }

  const hanoi = 'Manual, cap. 4, «Torre de Hanoi»'
  if (variable === 'hanoi3_movimientos' && valor < 7) {
    problemas.push(
      improbable(
        'La torre de 3 discos no se completa en menos de 7 movimientos: revisa el conteo o si se suspendió',
        hanoi,
      ),
    )
  }
  if (variable === 'hanoi4_movimientos' && valor < 15) {
    problemas.push(
      improbable(
        'El manual da 14 movimientos como mínimo, pero la torre de 4 discos no se completa en menos de 15 (2⁴ − 1): revisa el conteo o si se suspendió',
        `${hanoi}, corregido con el cálculo del mínimo`,
      ),
    )
  }
  if (
    (variable === 'semantica_total_categorias' || variable === 'semantica_abstractas') &&
    valor > COLUMNAS_SEMANTICAS
  ) {
    problemas.push(
      improbable(
        `El protocolo tiene ${COLUMNAS_SEMANTICAS} columnas para categorías`,
        'Manual, cap. 4, «Clasificaciones semánticas»',
      ),
    )
  }
  if (variable === 'metamemoria_pos' && valor > 45) {
    problemas.push(
      improbable(
        'Son cinco ensayos de nueve palabras: pasar de 45 exige predecir más de nueve',
        'Manual, cap. 4, «Metamemoria»',
      ),
    )
  }
  if (
    variable === 'juego_puntuacion_total' &&
    (valor < EXTREMOS_DEL_JUEGO.min || valor > EXTREMOS_DEL_JUEGO.max)
  ) {
    problemas.push(
      improbable(
        `Con 54 casillas y los castigos registrados, la puntuación va de ${EXTREMOS_DEL_JUEGO.min} a ${EXTREMOS_DEL_JUEGO.max}`,
        'Cálculo con la secuencia de banfe2_datos.json',
      ),
    )
  }
  return problemas
}

/** Revisa puntuaciones que se contradicen entre sí. Avisa, pero no impide calificar. */
export function revisarCoherencia(naturales: Naturales): Incoherencia[] {
  const incoherencias: Incoherencia[] = []
  const leer = (variable: Variable): number | null => {
    const natural = naturales[variable]
    return typeof natural === 'number' ? natural : null
  }

  for (const forma of ['stroopA', 'stroopB'] as const) {
    const variables: Variable[] = [`${forma}_aciertos`, `${forma}_errores_stroop`]
    const [aciertos, errores] = variables.map(leer)
    if (aciertos != null && errores != null && aciertos + errores > 84) {
      incoherencias.push({
        variables,
        texto: `${aciertos} aciertos y ${errores} errores suman ${aciertos + errores}, pero la lámina tiene 84 palabras`,
        fuente: 'Manual, cap. 4, «Efecto Stroop»',
      })
    }
  }

  const tiposDeCarta: Variable[] = [
    'cartas_aciertos',
    'cartas_perseveraciones',
    'cartas_perseveraciones_diferidas',
    'cartas_mantenimiento',
  ]
  const cartas = tiposDeCarta.map((variable) => leer(variable) ?? 0)
  const suma = cartas.reduce((total, n) => total + n, 0)
  if (suma > 64) {
    incoherencias.push({
      variables: tiposDeCarta,
      texto: `Aciertos y errores suman ${suma}, pero hay 64 cartas y cada una cuenta una sola vez`,
      fuente: 'Manual, cap. 4, «Clasificación de cartas»',
    })
  }

  const semanticas = 'Manual, cap. 4, «Clasificaciones semánticas»'
  const categorias = leer('semantica_total_categorias')
  const abstractas = leer('semantica_abstractas')
  const puntos = leer('semantica_puntuacion_total')
  const promedio = leer('semantica_promedio_animales')
  if (categorias !== null && abstractas !== null && abstractas > categorias) {
    incoherencias.push({
      variables: ['semantica_abstractas', 'semantica_total_categorias'],
      texto: `Hay ${abstractas} categorías abstractas y solo ${categorias} en total`,
      fuente: semanticas,
    })
  } else if (categorias !== null && puntos !== null) {
    // Las abstractas valen 3; las demás, 1 o 2. Sin ese dato, cada categoría vale de 1 a 3.
    const seguras = abstractas ?? 0
    const minimo = categorias + 2 * seguras
    const maximo = abstractas === null ? 3 * categorias : 2 * categorias + seguras
    if (puntos < minimo || puntos > maximo) {
      const posible = minimo === maximo ? `es ${minimo}` : `va de ${minimo} a ${maximo}`
      incoherencias.push({
        variables: [
          ...(abstractas === null ? [] : (['semantica_abstractas'] as const)),
          'semantica_total_categorias',
          'semantica_puntuacion_total',
        ],
        texto: `Con esas categorías, el puntaje ${posible}, no ${puntos}`,
        fuente: semanticas,
      })
    }
  }
  if (
    categorias !== null &&
    promedio !== null &&
    (categorias > 0 ? promedio < 2 : promedio > 0)
  ) {
    incoherencias.push({
      variables: ['semantica_total_categorias', 'semantica_promedio_animales'],
      texto: `Un total de categorías de ${categorias} y un promedio de animales de ${promedio} no encajan: cada categoría que cuenta tiene al menos dos`,
      fuente: semanticas,
    })
  }
  return incoherencias
}
