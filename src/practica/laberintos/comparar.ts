import type { NumeroDeLaberinto } from '../../contenido/laminas/laberintos'
import { calificarLaberintos, redondear, type FilaDeLaberinto } from '../../motor'
import { escribirReloj } from '../../ui/textos'
import { Cotejo, type Comparacion } from '../tipos'
import { filaDe, limiteDe, type CasoDeLaberintos, type Recorrido } from './casos'
import { COLUMNAS, escribirNumero, NOMBRE_DE_COLUMNA, type Columna } from './guion'

/** Lo que quien practica dejó anotado de un laberinto en el reto. */
export interface FilaDelReto {
  toca: number
  atraviesa: number
  sinSalida: number
  /** Lo que escribió en Tiempo. `null` si no escribió nada. */
  tiempo: number | null
  /** Lo que marcaba su cronómetro al detenerlo. */
  cronometro: number | null
  /** Segundo en que lo suspendió, según el reloj de la persona. */
  suspendido: number | null
}

export interface RegistroDelReto {
  filas: Readonly<Record<NumeroDeLaberinto, FilaDelReto>>
  atraviesa: number | null
  sinSalida: number | null
  promedio: number | null
  /** `medio`: respondió que el manual no lo indica. */
  redondeo: number | 'medio' | null
}

const REGLA_DE_COLUMNA = {
  toca: 'laberintos.toca',
  atraviesa: 'laberintos.atraviesa',
  sinSalida: 'laberintos.mitad',
} as const satisfies Record<Columna, string>

const PORQUE_DE_COLUMNA: Record<Columna, string> = {
  toca: 'Tocar es rozar la pared sin pasar al otro lado.',
  atraviesa: 'Se cuenta cada vez que la línea cruza una pared.',
  sinSalida: 'Se cuenta solo si recorre más de la mitad del camino, llegue o no a la pared.',
}

const vacio = (valor: number | null) => (valor === null ? 'en blanco' : escribirNumero(valor))

function cotejarFila(
  cotejo: Cotejo,
  recorrido: Recorrido,
  suya: FilaDelReto,
  limite: number,
  tolerancia: number,
) {
  const donde = `Laberinto ${recorrido.laberinto}`
  const { segundos } = recorrido
  const suspendido = suya.suspendido
  const debida = segundos === null ? 'Suspender' : 'No suspender'

  if (segundos === null) {
    const adelanto = suspendido === null ? 0 : limite - suspendido
    cotejo.comparar({
      regla: 'laberintos.limite',
      donde,
      tuyo:
        suspendido === null
          ? 'No lo suspendiste'
          : Math.abs(adelanto) <= tolerancia
            ? debida
            : `Lo suspendiste a los ${escribirReloj(suspendido)}`,
      correcto: debida,
      porque: `Con esta edad, el límite es ${escribirReloj(limite)} por laberinto.`,
    })
  } else if (suspendido !== null) {
    cotejo.mal({
      regla: 'laberintos.limite',
      donde,
      tuyo: `Lo suspendiste a los ${escribirReloj(suspendido)}`,
      correcto: `Lo resolvió en ${escribirReloj(segundos)}`,
      porque: `Con esta edad, el límite es ${escribirReloj(limite)} por laberinto.`,
    })
  } else {
    const marca = suya.cronometro
    if (marca !== null && Math.abs(marca - segundos) <= tolerancia) cotejo.bien('laberintos.cronometro')
    else {
      cotejo.mal({
        regla: 'laberintos.cronometro',
        donde,
        tuyo: marca === null ? 'Sin medir' : escribirReloj(marca),
        correcto: escribirReloj(segundos),
        porque: 'Se pone en marcha al decir «Comience» y se detiene cuando llega a la «S».',
      })
    }
    // Se compara con su propio cronómetro: medir mal y convertir mal son errores distintos.
    if (marca !== null && (marca >= 60 || suya.tiempo === null || Math.abs(suya.tiempo - marca) > 1)) {
      const convertido = suya.tiempo !== null && Math.abs(suya.tiempo - marca) <= 1
      cotejo.comparar({
        regla: 'laberintos.segundos',
        donde,
        tuyo: convertido ? 'Bien convertido' : vacio(suya.tiempo),
        correcto: convertido ? 'Bien convertido' : `${Math.round(marca)}`,
        porque: `Tu cronómetro marcaba ${escribirReloj(marca)}, que son ${Math.round(marca)} segundos.`,
      })
    }
  }

  const correcta = filaDe(recorrido, suspendido ?? Infinity)
  const huboCallejon = recorrido.momentos.some(({ clase }) => clase === 'callejon')
  for (const columna of COLUMNAS) {
    const [tuyo, correcto] = [suya[columna], correcta[columna]]
    // Un 0 donde no pasó nada no demuestra nada; donde regresó antes de la mitad, sí.
    if (tuyo === 0 && correcto === 0 && !(columna === 'sinSalida' && huboCallejon)) continue
    cotejo.comparar({
      regla: REGLA_DE_COLUMNA[columna],
      donde: `${donde} · ${NOMBRE_DE_COLUMNA[columna]}`,
      tuyo: `${tuyo}`,
      correcto: `${correcto}`,
      porque: PORQUE_DE_COLUMNA[columna],
    })
  }
}

/** Las filas del reto como las lee el motor: sin tiempo, el laberinto no cuenta. */
export function filasDelReto(registro: RegistroDelReto): FilaDeLaberinto[] {
  return Object.values(registro.filas).map(({ suspendido, tiempo, ...errores }) => ({
    ...errores,
    segundos: suspendido === null ? tiempo : null,
  }))
}

/**
 * Compara el reto con la aplicación correcta. Los totales se comprueban con las filas de quien
 * practica: así un error de conteo no se cobra dos veces.
 */
export function compararLaberintos(
  caso: CasoDeLaberintos,
  registro: RegistroDelReto,
  tolerancia: number,
): Comparacion {
  const cotejo = new Cotejo()
  const limite = limiteDe(caso)
  for (const recorrido of caso.recorridos) {
    cotejarFila(cotejo, recorrido, registro.filas[recorrido.laberinto], limite, tolerancia)
  }

  const filas = filasDelReto(registro)
  const suyo = calificarLaberintos(filas)
  if (!suyo) return cotejo
  const haySuspendidos = suyo.resueltos < filas.length

  for (const columna of ['atraviesa', 'sinSalida'] as const) {
    const correcto = columna === 'atraviesa' ? suyo.atravesar : suyo.sinSalida
    const conTodas = filas.reduce((suma, fila) => suma + fila[columna], 0)
    const porSuspendido = conTodas !== correcto
    cotejo.comparar({
      regla: porSuspendido ? 'laberintos.resueltos' : 'laberintos.suma',
      donde: `Total de ${NOMBRE_DE_COLUMNA[columna]}`,
      tuyo: vacio(registro[columna]),
      correcto: `${correcto}`,
      porque: porSuspendido
        ? 'Los errores del laberinto suspendido no se suman.'
        : 'Es la suma de lo que anotaste en cada laberinto.',
    })
  }

  const cerca =
    registro.promedio !== null && Math.abs(registro.promedio - suyo.tiempo) < 0.06
  cotejo.comparar({
    regla: 'laberintos.promedio',
    donde: 'Tiempo promedio',
    tuyo: cerca ? escribirNumero(suyo.tiempo) : vacio(registro.promedio),
    correcto: escribirNumero(suyo.tiempo),
    porque: haySuspendidos
      ? `Es el promedio de los ${suyo.resueltos} laberintos resueltos.`
      : 'Es la suma de los tiempos entre los laberintos resueltos.',
  })

  const redondo = redondear(suyo.tiempo, null)
  const nombrar = (valor: number | 'medio' | null) =>
    valor === 'medio' ? 'El manual no lo indica' : vacio(valor)
  cotejo.comparar({
    regla: 'laberintos.redondeo',
    donde: 'Tiempo en la hoja de resumen',
    tuyo: nombrar(registro.redondeo),
    correcto: nombrar(redondo ?? 'medio'),
    porque:
      redondo === null
        ? 'Con 0.5 exacto el manual no dice hacia dónde redondear.'
        : 'Menos de 0.5 baja; más de 0.5 sube.',
  })
  return cotejo
}
