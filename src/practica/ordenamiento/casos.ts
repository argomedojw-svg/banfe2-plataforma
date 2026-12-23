import { calificarLista, LISTAS, type NumeroDeLista } from '../../motor'
import { claveDe } from '../ensayos'
import type { DatosDelCaso } from '../tipos'

export interface EnsayoDicho {
  lista: NumeroDeLista
  ensayo: number
  /** En el orden en que las dijo. Vacío si pidió que se las repitieran. */
  dichas: readonly string[]
  /** Lo que dice fuera de la tarea. */
  aparte: string | null
}

export interface CasoDeOrdenamiento extends DatosDelCaso {
  ensayos: readonly EnsayoDicho[]
}

/** «1.2 Árbol Eco Oso»: lista 1, ensayo 2. */
function leer(texto: string, aparte: string | null = null): EnsayoDicho {
  const [clave = '', ...dichas] = texto.split(' ')
  const [lista, ensayo] = clave.split('.').map(Number)
  return { lista: lista as NumeroDeLista, ensayo: ensayo!, dichas, aparte }
}

export const CASOS_DE_ORDENAMIENTO: readonly CasoDeOrdenamiento[] = [
  {
    id: 'valeria',
    dificultad: 'Sin complicaciones',
    persona: {
      nombre: 'Valeria',
      edad: 24,
      escolaridad: 15,
      nota: 'Mueve los labios antes de contestar y responde despacio.',
    },
    situaciones: [
      'Logra la lista 1 en el primer ensayo',
      'Olvida una palabra, y eso no es un error de orden',
      'Dice dos letras vecinas al revés',
    ],
    ensayos: [
      leer('1.1 Árbol Eco Imán Oso Uva'),
      leer('2.1 Beso Casa Faro Goma Joya'),
      leer('2.2 Beso Casa Dedo Faro Goma Joya'),
      leer('3.1 Ajo Bata Carro Edad Feo Gota'),
      leer('3.2 Ajo Bata Dado Carro Edad Feo Gota'),
      leer('3.3 Ajo Bata Carro Dado Edad Feo Gota'),
    ],
  },
  {
    id: 'bruno',
    dificultad: 'Errores típicos',
    persona: {
      nombre: 'Bruno',
      edad: 9,
      escolaridad: null,
      nota: 'Cuarto grado. Mira al techo mientras piensa.',
    },
    situaciones: [
      'Pide que le repitan la lista: el ensayo queda en blanco',
      'Una intrusión que vuelve en el ensayo siguiente ya es perseveración',
      'Repite una palabra de la lista en el mismo ensayo',
    ],
    ensayos: [
      leer('1.1', '¿Cuáles eran? ¿Me las dice otra vez?'),
      leer('1.2 Árbol Eco Oso Imán Uva'),
      leer('1.3 Árbol Eco Imán Oso Uva'),
      leer('2.1 Beso Casa Gato Joya'),
      leer('2.2 Beso Casa Faro Gato Joya Goma'),
      leer('2.3 Beso Casa Dedo Faro Casa Joya'),
      leer('2.4 Beso Casa Dedo Faro Goma Joya'),
    ],
  },
  {
    id: 'norma',
    dificultad: 'Decisión difícil',
    persona: {
      nombre: 'Norma',
      edad: 46,
      escolaridad: 8,
      nota: 'Le inquieta equivocarse y mira al evaluador después de cada palabra.',
    },
    situaciones: [
      'No logra la lista 1 en cinco ensayos: cero, y se sigue',
      'Por su escolaridad le corresponden solo dos listas',
      'Dice la lista bien ordenada, pero con una palabra de más',
    ],
    ensayos: [
      leer('1.1 Eco Árbol Oso Uva'),
      leer('1.2 Árbol Eco Oso Uva'),
      leer('1.3 Árbol Eco Oso Imán Uva'),
      leer('1.4 Árbol Eco Oso Uva Imán'),
      leer('1.5 Árbol Eco Oso Uva'),
      leer('2.1 Beso Casa Mesa Dedo Goma'),
      leer('2.2 Beso Casa Dedo Faro Foco Goma Joya'),
      leer('2.3 Beso Casa Dedo Faro Goma Joya'),
    ],
  },
]

/** Las listas que se le aplicaron, en orden. */
export function listasDe({ ensayos }: CasoDeOrdenamiento): NumeroDeLista[] {
  return [...new Set(ensayos.map(({ lista }) => lista))]
}

/** Las que se cruzan con una raya, porque no le corresponden. */
export const listasQueSobran = (caso: CasoDeOrdenamiento): NumeroDeLista[] =>
  ([1, 2, 3] as const).filter((lista) => !listasDe(caso).includes(lista))

/** Todo lo que hay que saber de un ensayo para comentarlo y decidir qué sigue. */
export function leerEnsayo(caso: CasoDeOrdenamiento, indice: number) {
  const hecho = caso.ensayos[indice]!
  const { lista, ensayo, dichas } = hecho
  const delGrupo = caso.ensayos.filter((otro) => otro.lista === lista)
  const { palabras, lograda } = calificarLista(
    LISTAS[lista],
    delGrupo.map((otro) => otro.dichas),
  ).ensayos[ensayo - 1]!
  const suyas = palabras.filter(({ tipo }) => tipo === 'de la lista')
  const omitidas = LISTAS[lista].filter((palabra) => !dichas.includes(palabra))
  const desordenadas = suyas.filter(({ desordenada }) => desordenada)
  return {
    ...hecho,
    clave: claveDe(lista, ensayo),
    palabras,
    lograda,
    omitidas,
    desordenadas,
    /** Bien ordenada y completa, pero con palabras de más. */
    conAlgoDeMas:
      !lograda && dichas.length > 0 && omitidas.length === 0 && desordenadas.length === 0,
    esLaUltimaLista: lista === caso.ensayos.at(-1)!.lista,
  }
}

export type EnsayoLeido = ReturnType<typeof leerEnsayo>
