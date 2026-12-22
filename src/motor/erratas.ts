import adicionales from '../datos/erratas-adicionales.json'
import { DATOS } from './datos'
import { redondear } from './redondeo'
import type { Codigo, Columna, Errata, FilaB, IdGrupo } from './tipos'
import type { Variable } from './variables'

/**
 * Lectura de las erratas: en `banfe2_datos.json` son frases, y aquí se dice a qué valores
 * tocan y cómo quedaría la celda corregida. Una prueba exige una lectura por errata.
 */

export interface ErrataA {
  errata: Errata
  desde: number
  hasta: number | null
  /** La celda como quedaría corregida. `null`: no se propone nada. */
  celda: { codigo: Codigo; min: number; max: number | null } | null
}

/** Una fila de la tabla B que cambia: de puntuación normalizada o de natural. */
type CambioB =
  | { natural: number; normalizadas: readonly number[] }
  | { natural: number; aparicion: 'unica' | 'primera' | 'segunda'; esNatural: number }

export interface ErrataB {
  errata: Errata
  cambios: readonly CambioB[]
}

export interface ErrataPerfil {
  errata: Errata
  /** Tramos de puntuación natural a los que afecta. */
  tramos: readonly (readonly [number, number])[]
  celda: { nivel: number; min: number; max: number } | null
}

function buscar(tabla: string, grupo: IdGrupo, variable: string, impreso: string): Errata {
  const errata = DATOS.erratas.find(
    (candidata) =>
      candidata.tabla === tabla &&
      candidata.grupo === grupo &&
      candidata.variable === variable &&
      candidata.impreso === impreso,
  )
  if (!errata) throw new Error(`banfe2_datos.json no trae la errata ${tabla} ${grupo} ${variable}`)
  return errata
}

export const ERRATAS_A: readonly ErrataA[] = [
  {
    errata: buscar('A-4', '12-13', 'juego_puntuacion_total', '29 y 30 no tienen código'),
    desde: 29,
    hasta: 30,
    celda: { codigo: 4, min: 27, max: 30 },
  },
  {
    errata: buscar('A-7', '16-30_esc10-24', 'resta40_tiempo', '74 a 78 no tienen código'),
    desde: 74,
    hasta: 78,
    celda: null,
  },
  {
    errata: buscar('A-7', '16-30_esc10-24', 'cartas_tiempo', '547 a 576 no tienen código'),
    desde: 547,
    hasta: 576,
    celda: null,
  },
  {
    errata: buscar('A-9', '56-65_esc10-24', 'cartas_tiempo', 'código 5 = 1-367'),
    desde: 310,
    hasta: 367,
    celda: { codigo: 5, min: 1, max: 309 },
  },
  {
    errata: buscar('A-9', '56-65_esc10-24', 'juego_puntuacion_total', 'código 2 = 0-16'),
    desde: 0,
    hasta: 2,
    celda: { codigo: 2, min: 3, max: 16 },
  },
  ...adicionales.erratas.map(({ desde, hasta, celda, ...errata }) => ({
    errata: errata as Errata,
    desde,
    hasta,
    celda: celda as ErrataA['celda'],
  })),
]

/** Interpola en línea recta entre dos filas, con el redondeo del manual. */
function interpolar(natural: number, [x0, y0]: [number, number], [x1, y1]: [number, number]) {
  const exacta = y0 + ((natural - x0) * (y1 - y0)) / (x1 - x0)
  const redondeada = redondear(exacta, null)
  if (redondeada === null) throw new Error(`La interpolación de ${natural} da 0.5 exacto`)
  return redondeada
}

const FILAS_EN_BLANCO = Array.from({ length: 17 }, (_, i) => 167 + i)

export const ERRATAS_B: readonly ErrataB[] = [
  {
    errata: buscar('B-1', '6-7', 'PFA', 'natural 9 -> 10'),
    cambios: [{ natural: 9, normalizadas: [110] }],
  },
  {
    errata: buscar('B-2', '8-9', 'DL', 'naturales 167 a 183 -> en blanco'),
    cambios: FILAS_EN_BLANCO.map((natural) => ({
      natural,
      normalizadas: [interpolar(natural, [166, 108], [184, 120])],
    })),
  },
  {
    errata: buscar('B-3', '10-11', 'TOTAL', 'natural 391 -> 80'),
    cambios: [{ natural: 391, normalizadas: [90] }],
  },
  {
    errata: buscar('B-4', '12-13', 'OM', 'natural 196 repetido (la primera vez -> 91)'),
    cambios: [{ natural: 196, aparicion: 'primera', esNatural: 193 }],
  },
  {
    errata: buscar('B-4', '12-13', 'TOTAL', 'naturales 352, 402 y 412 repetidos'),
    cambios: [352, 402, 412].map((natural) => ({
      natural,
      aparicion: 'segunda',
      esNatural: natural + 1,
    })),
  },
  {
    errata: buscar('B-5', '14-15', 'TOTAL', 'natural 378 repetido'),
    cambios: [{ natural: 378, aparicion: 'segunda', esNatural: 379 }],
  },
  {
    errata: buscar('B-5', '14-15', 'TOTAL', 'natural "42" -> 101'),
    cambios: [{ natural: 42, aparicion: 'unica', esNatural: 422 }],
  },
  {
    errata: buscar('B-7', '16-30_esc4-9', 'TOTAL', 'natural 359 -> 84'),
    cambios: [{ natural: 359, normalizadas: [81, 82] }],
  },
  {
    errata: buscar('B-10', '31-55_esc10-24', 'DL', 'natural 136 repetido'),
    cambios: [{ natural: 136, aparicion: 'primera', esNatural: 135 }],
  },
  {
    errata: buscar('B-10', '56-65_esc10-24', 'DL', 'natural 209 -> 112'),
    cambios: [{ natural: 209, normalizadas: [120] }],
  },
  {
    errata: buscar('B-10', '56-65_esc10-24', 'TOTAL', 'natural 404 -> 108'),
    cambios: [{ natural: 404, normalizadas: [100] }],
  },
]

export const ERRATAS_PERFIL: readonly ErrataPerfil[] = [
  {
    errata: buscar('Perfil', '6-7', 'juego_puntuacion_total', '19.21'),
    tramos: [[19, 21]],
    celda: { nivel: 10, min: 19, max: 21 },
  },
  {
    errata: buscar('Perfil', '56-65_esc10-24', 'cartas_tiempo', '1-127 y 127-149 se solapan'),
    tramos: [[127, 127]],
    celda: null,
  },
  {
    errata: buscar('Perfil', '56-65_esc10-24', 'stroopA_errores_stroop', 'salto de 11 a >19'),
    tramos: [[12, 18]],
    celda: null,
  },
  {
    errata: buscar('Perfil', '56-65_esc10-24', 'stroopA_tiempo', '31-22'),
    tramos: [[22, 31]],
    celda: null,
  },
  {
    errata: buscar('Perfil', '66-80_esc10-24', 'resta40_aciertos', '13 aparece en dos niveles'),
    tramos: [[12, 13]],
    celda: null,
  },
  {
    errata: buscar('Perfil', '66-80_esc10-24', 'fluidez_aciertos', '33-4'),
    tramos: [[33, 34]],
    celda: null,
  },
  {
    errata: buscar('Perfil', '66-80_esc10-24', 'refranes_tiempo', '84-70'),
    tramos: [[70, 84]],
    celda: null,
  },
  {
    errata: buscar('Perfil', '66-80_esc10-24', 'stroopB_tiempo', '38-30, 47-39 y 56-48'),
    tramos: [[30, 56]],
    celda: null,
  },
  {
    // El 76 impreso en el nivel 6 ocupa el lugar del 79: afecta a los dos.
    errata: buscar('Perfil', '66-80_esc10-24', 'stroopB_aciertos', 'secuencia 80 / 76 / 78'),
    tramos: [
      [76, 76],
      [79, 79],
    ],
    celda: null,
  },
]

export function errataA(grupo: IdGrupo, variable: Variable, valor: number): ErrataA | undefined {
  return ERRATAS_A.find(
    ({ errata, desde, hasta }) =>
      errata.grupo === grupo &&
      errata.variable === variable &&
      valor >= desde &&
      (hasta === null || valor <= hasta),
  )
}

export function errataPerfil(
  grupo: IdGrupo,
  variable: Variable,
  valor: number,
): ErrataPerfil | undefined {
  return ERRATAS_PERFIL.find(
    ({ errata, tramos }) =>
      errata.grupo === grupo &&
      errata.variable === variable &&
      tramos.some(([desde, hasta]) => valor >= desde && valor <= hasta),
  )
}

export function erratasB(grupo: IdGrupo, columna: Columna): ErrataB[] {
  return ERRATAS_B.filter(({ errata }) => errata.grupo === grupo && errata.variable === columna)
}

export function tocaNatural({ cambios }: ErrataB, natural: number): boolean {
  return cambios.some(
    (cambio) =>
      cambio.natural === natural || ('esNatural' in cambio && cambio.esNatural === natural),
  )
}

/** Fila de la tabla B ya corregida. Puede admitir dos normalizadas («81 u 82»). */
export interface FilaCorregida {
  natural: number
  normalizadas: readonly number[]
  /** El natural impreso era otro: esta fila no sirve para saber dónde empieza la tabla. */
  desplazada: boolean
}

export function corregirB(filas: readonly FilaB[], erratas: readonly ErrataB[]): FilaCorregida[] {
  const corregidas = filas.map(([natural, normalizada]) => ({
    natural,
    normalizadas: normalizada === null ? [] : [normalizada],
    desplazada: false,
  }))
  for (const cambio of erratas.flatMap(({ cambios }) => cambios)) {
    const apariciones = filas.flatMap(([natural], i) => (natural === cambio.natural ? [i] : []))
    const i = 'esNatural' in cambio && cambio.aparicion === 'segunda' ? apariciones[1] : apariciones[0]
    const fila = i === undefined ? undefined : corregidas[i]
    if (!fila) throw new Error(`La tabla no trae la fila ${cambio.natural} que se quiere corregir`)
    if ('esNatural' in cambio) {
      fila.natural = cambio.esNatural
      fila.desplazada = true
    } else {
      fila.normalizadas = [...cambio.normalizadas]
    }
  }
  return corregidas
}
