import { desvio, elegir, entre, type Azar } from '../../azar'
import { filaDeTablaA, type Area, type GrupoNormativo, type Variable } from '../../motor'
import type { Persona } from '../tipos'

/** Todo lo que hace falta para inventar lo que hará una persona en una subprueba. */
export interface Quien {
  azar: Azar
  persona: Persona
  grupo: GrupoNormativo
  /** Cómo rinde en cada área frente a su grupo: 0 es lo esperable y −2, muy por debajo. */
  nivel: Readonly<Record<Area, number>>
}

/** Ninguno aparece en los ejemplos escritos a mano. */
const NOMBRES = [
  'Adela', 'Adrián', 'Agustín', 'Alicia', 'Antonia', 'Aurora', 'Beatriz', 'Benjamín', 'Blanca',
  'Carla', 'Cecilia', 'César', 'Cristóbal', 'Dalia', 'Damián', 'Edgar', 'Elena', 'Elisa', 'Emilio',
  'Enrique', 'Ernesto', 'Estela', 'Fabiola', 'Felipe', 'Fernanda', 'Gabriel', 'Gloria', 'Graciela',
  'Héctor', 'Inés', 'Isidro', 'Jacinto', 'Jimena', 'Josefina', 'Laura', 'Leticia', 'Lorena',
  'Luciano', 'Magdalena', 'Manuel', 'Marcelo', 'Margarita', 'Matías', 'Miriam', 'Noemí', 'Olga',
  'Óscar', 'Patricia', 'Pilar', 'Rafael', 'Regina', 'Ricardo', 'Rubén', 'Samuel', 'Silvia',
  'Susana', 'Vicente', 'Víctor', 'Violeta', 'Yolanda',
] as const

const NOTAS: readonly { hasta: number; estudios: number; notas: readonly string[] }[] = [
  {
    hasta: 11,
    estudios: 24,
    notas: ['Le gusta dibujar.', 'Colecciona estampas.', 'Juega fútbol en el recreo.'],
  },
  {
    hasta: 15,
    estudios: 24,
    notas: ['Toca la guitarra.', 'Lee historietas.', 'Entrena natación por las tardes.'],
  },
  {
    hasta: 65,
    estudios: 9,
    notas: ['Trabaja en un mercado.', 'Reparte pedidos en bicicleta.', 'Hace arreglos de ropa.'],
  },
  {
    hasta: 55,
    estudios: 24,
    notas: ['Trabaja en una oficina.', 'Da clases en una escuela.', 'Atiende una farmacia.'],
  },
  {
    hasta: 80,
    estudios: 24,
    notas: ['Cuida un huerto.', 'Canta en un coro.', 'Lleva las cuentas de un negocio familiar.'],
  },
]

/** Nadie termina más años de estudio de los que caben desde los seis. */
const ANTES_DE_LA_ESCUELA = 6
const ESCOLARIDAD_CORRIENTE = 20

export function inventarPersona(azar: Azar, { edad, escolaridad }: GrupoNormativo): Persona {
  const suya = entre(azar, edad[0], edad[1])
  const estudios =
    escolaridad &&
    entre(
      azar,
      escolaridad[0],
      Math.max(
        escolaridad[0],
        Math.min(escolaridad[1], ESCOLARIDAD_CORRIENTE, suya - ANTES_DE_LA_ESCUELA),
      ),
    )
  const { notas } = NOTAS.find(
    ({ hasta, estudios: tope }) => suya <= hasta && (estudios ?? tope) <= tope,
  )!
  return {
    nombre: elegir(azar, NOMBRES),
    edad: suya,
    escolaridad: estudios,
    nota: elegir(azar, notas),
  }
}

/** Las tres áreas van algo juntas, y cada una por su lado. */
export function inventarNivel(azar: Azar): Quien['nivel'] {
  const general = desvio(azar) * 0.7 - 0.2
  const area = () => Math.max(-2.2, Math.min(2, general + desvio(azar) * 0.8))
  return { OM: area(), PFA: area(), DL: area() }
}

/** Dónde empieza cada código, en desvíos: el 3 es el central. */
const CORTES = [-1.5, -0.6, 0.6, 1.3] as const
/** Una celda «1-45» no llega de verdad a un segundo, ni «>262» se aleja sin fin. */
const HOLGURA = 0.15

/**
 * Una puntuación natural como las de su grupo. Sale de la tabla A: primero el código que
 * corresponde a su nivel y después un valor de esa celda.
 */
export function apuntar(
  { azar, grupo, nivel }: Quien,
  variable: Variable,
  area: Area,
): number {
  const buscado = CORTES.filter((corte) => nivel[area] + desvio(azar) * 0.5 >= corte).length + 1
  const celdas = filaDeTablaA(grupo, variable)?.flatMap(({ codigo, rango }) =>
    rango ? [{ lejos: Math.abs(codigo - buscado), ...rango }] : [],
  )
  if (!celdas) throw new Error(`${variable} no pasa por la tabla A`)
  const { min, max } = celdas.sort((una, otra) => una.lejos - otra.lejos)[0]!
  const tope = max ?? Math.ceil(min * (1 + HOLGURA))
  const suelo = min <= 1 && tope > 20 ? Math.ceil(tope * 0.6) : min
  return entre(azar, suelo, Math.max(suelo, tope))
}

export const acotar = (valor: number, minimo: number, maximo: number) =>
  Math.max(minimo, Math.min(maximo, valor))

/** `cuantos` segundos enteros, cada uno mayor que el anterior, hasta llegar justo a `hasta`. */
export function repartirSegundos(azar: Azar, cuantos: number, hasta: number): number[] {
  const pesos = Array.from({ length: cuantos }, () => 0.6 + azar())
  const total = pesos.reduce((suma, peso) => suma + peso, 0)
  let llevado = 0
  const segundos = pesos.map((peso) => {
    llevado += peso
    return Math.max(1, Math.round((llevado / total) * hasta))
  })
  // Dos seguidos no caen en el mismo segundo: se adelanta el de antes.
  for (let i = segundos.length - 2; i >= 0; i -= 1) {
    segundos[i] = Math.min(segundos[i]!, segundos[i + 1]! - 1)
  }
  return segundos
}
