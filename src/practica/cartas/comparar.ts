import type { ClaseDeError, Criterio, Letra } from '../../motor'
import { contar, escribirReloj } from '../../ui/textos'
import { Cotejo, type Comparacion } from '../tipos'
import type { CasoDeCartas, Jugada } from './casos'
import { explicarClase, NOMBRE_DE_CLASE, REGLA_DE_CLASE, type PieDeCartas } from './guion'
import {
  marcasDe,
  mismasMarcas,
  NOMBRE_DE_CRITERIO,
  revisarMarcas,
  type FilaDeMarcas,
  type Respuesta,
} from './marcas'

export interface FilaDelReto {
  marcas: FilaDeMarcas
  respuesta: Respuesta
}

export interface RegistroDelReto {
  /** Una por carta anotada, en orden. Puede haber de más, si no se suspendió a tiempo. */
  filas: readonly FilaDelReto[]
  /** Clase que puso a cada error, por número de carta. */
  clases: Readonly<Record<number, ClaseDeError>>
  pie: PieDeCartas
}

const SIGNOS = { diagonal: 'diagonal', subrayado: 'subrayada', equis: 'X' } as const

/** «Círculo en F · F diagonal · N subrayada · calla» */
export function escribirFila({ marcas, respuesta }: FilaDelReto): string {
  const signos = (Object.entries(marcas.signos) as [Letra, keyof typeof SIGNOS][]).map(
    ([letra, signo]) => `${letra} ${SIGNOS[signo]}`,
  )
  return [
    marcas.circulo && `círculo en ${marcas.circulo}`,
    signos.length > 0 ? signos.join(', ') : 'sin marcas',
    respuesta === 'incorrecto' ? '«incorrecto»' : 'en silencio',
  ]
    .filter(Boolean)
    .join(' · ')
}

/** Lo que contó quien practica, según su propia hoja. */
export function contarHoja({ filas, clases }: RegistroDelReto): Omit<PieDeCartas, 'tiempo'> {
  const de = (clase: ClaseDeError) =>
    filas.filter((fila, i) => !esAcierto(fila) && clases[i + 1] === clase).length
  return {
    aciertos: filas.filter(esAcierto).length,
    errores: de('error'),
    perseveraciones: de('perseveracion'),
    diferidas: de('diferida'),
    mantenimiento: de('mantenimiento'),
  }
}

export function esAcierto({ marcas }: FilaDelReto): boolean {
  return Object.values(marcas.signos).includes('diagonal')
}

/** Cartas anotadas con un criterio que no era el que estaba en curso. */
interface Desfase {
  desde: number
  usado: Criterio
  debido: Criterio
  cartas: number
}

const sinCirculo = (marcas: FilaDeMarcas): FilaDeMarcas => ({ ...marcas, circulo: null })

/** Compara fila por fila siguiendo el criterio que quien practica creía tener en curso. */
function cotejarFilas(cotejo: Cotejo, jugadas: readonly Jugada[], filas: readonly FilaDelReto[]) {
  let suyo: Criterio | null = null
  let desfase: Desfase | null = null

  const cerrarDesfase = () => {
    if (!desfase) return
    const { desde, usado, debido, cartas } = desfase
    cotejo.mal({
      regla: 'cartas.cambio',
      donde: cartas === 1 ? `Carta ${desde}` : `Desde la carta ${desde}`,
      tuyo: `Anotaste con ${NOMBRE_DE_CRITERIO[usado]}`,
      correcto: `El criterio era ${NOMBRE_DE_CRITERIO[debido]}`,
      porque:
        cartas === 1
          ? 'El criterio cambia al décimo acierto, seguidos o no.'
          : `Por esto salieron distintas ${cartas} cartas. Cuenta como un solo error.`,
    })
    desfase = null
  }

  filas.forEach((fila, i) => {
    const { numero, letras, criterio, abreSerie } = jugadas[i]!
    if (!criterio) return
    const debida = marcasDe(letras, criterio, abreSerie)
    const { circulo } = fila.marcas
    if (circulo && circulo !== 'O') suyo = circulo
    const coincideCon = (cual: Criterio) => {
      const una = marcasDe(letras, cual, false)
      return (
        mismasMarcas(sinCirculo(fila.marcas), una.marcas) && fila.respuesta === una.respuesta
      )
    }

    if (suyo && suyo !== criterio && coincideCon(suyo)) {
      // Con algunas cartas, los dos criterios se anotan igual: ahí no se ve cuál usó.
      if (coincideCon(criterio)) return
      desfase = desfase
        ? { ...desfase, cartas: desfase.cartas + 1 }
        : { desde: numero, usado: suyo, debido: criterio, cartas: 1 }
      return
    }

    // Volvió al criterio debido más tarde: el círculo a destiempo ya se explica con el desfase.
    const seReincorpora = desfase !== null && !abreSerie
    if (coincideCon(criterio)) {
      cerrarDesfase()
      suyo = criterio
    }
    const marcas = seReincorpora ? sinCirculo(fila.marcas) : fila.marcas
    const reparos = revisarMarcas({ letras, criterio, abreSerie }, marcas, fila.respuesta)
    const [primero] = reparos
    if (!primero) {
      cotejo.bien('cartas.coincidencias')
      cotejo.bien('cartas.respuesta')
      if (abreSerie) cotejo.bien(numero === 1 ? 'cartas.circulo' : 'cartas.cambio')
      return
    }
    cotejo.mal({
      regla: primero.regla,
      donde: `Carta ${numero}`,
      tuyo: escribirFila(fila),
      correcto: escribirFila(debida),
      porque: reparos.map(({ porque }) => porque).join(' '),
    })
  })
  cerrarDesfase()
}

/**
 * Compara el reto con la aplicación correcta. Quien no nota un cambio de criterio marca mal
 * todas las cartas siguientes: eso es un error, no diez, y así se cuenta.
 */
export function compararCartas(caso: CasoDeCartas, registro: RegistroDelReto): Comparacion {
  const cotejo = new Cotejo()
  const { jugadas } = caso
  const filas = registro.filas.slice(0, jugadas.length)
  cotejarFilas(cotejo, jugadas, filas)

  for (const jugada of jugadas.slice(0, filas.length)) {
    const { numero, clases } = jugada
    const fila = filas[numero - 1]
    if (clases.length === 0 || !fila || esAcierto(fila)) continue
    const suya = registro.clases[numero]
    const doble = clases.length > 1
    const [primera] = clases
    const regla = doble ? 'cartas.elegir' : REGLA_DE_CLASE[primera!.clase]
    if (suya && clases.some(({ clase }) => clase === suya)) cotejo.bien(regla)
    else {
      cotejo.mal({
        regla,
        donde: `Carta ${numero}`,
        tuyo: suya ? NOMBRE_DE_CLASE[suya] : 'Sin clase',
        correcto: clases.map(({ clase }) => NOMBRE_DE_CLASE[clase]).join(' o '),
        porque: clases.map((clase) => explicarClase(jugada, clase)).join(' '),
      })
    }
  }

  const deMas = registro.filas.length - jugadas.length
  if (caso.suspendida || deMas !== 0) {
    cotejo.comparar({
      regla: 'cartas.limite',
      donde: 'Diez minutos',
      tuyo:
        deMas > 0
          ? `Seguiste ${contar(deMas, 'carta', 'cartas')} más`
          : deMas < 0
            ? `Suspendiste tras la carta ${registro.filas.length}`
            : 'Suspender a tiempo',
      correcto: caso.suspendida ? 'Suspender a tiempo' : 'Llegar a la carta 64',
      porque: 'La prueba se suspende después de 10 minutos, ni antes ni después.',
    })
  }

  const hoja = contarHoja(registro)
  const casillas = [
    ['aciertos', 'Aciertos'],
    ['perseveraciones', 'Perseveraciones'],
    ['diferidas', 'Perseveraciones diferidas'],
    ['mantenimiento', 'Errores de mantenimiento'],
  ] as const
  for (const [casilla, rotulo] of casillas) {
    cotejo.comparar({
      regla: 'cartas.conteo',
      donde: rotulo,
      tuyo: registro.pie[casilla] === null ? 'En blanco' : `${registro.pie[casilla]}`,
      correcto: `${hoja[casilla]}`,
      porque: 'Se compara con lo que marcaste en tu propia hoja.',
    })
  }
  cotejo.comparar({
    regla: 'cartas.tiempo',
    donde: 'Tiempo, en segundos',
    tuyo: registro.pie.tiempo === null ? 'En blanco' : `${registro.pie.tiempo}`,
    correcto: `${caso.segundos}`,
    porque: `El cronómetro marcaba ${escribirReloj(caso.segundos)}.`,
  })
  return cotejo
}
