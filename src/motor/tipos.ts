import type { Area, Variable } from './variables'

/** Columnas de la tabla B: las tres áreas y el total de la batería. */
export type Columna = Area | 'TOTAL'

export type Codigo = 1 | 2 | 3 | 4 | 5

/** `max: null` significa sin límite superior. */
export interface Rango {
  min: number
  max: number | null
}

export type Nivel =
  | 'Normal alto'
  | 'Normal'
  | 'Alteración leve-moderada'
  | 'Alteración severa'

export type IdGrupo =
  | '6-7'
  | '8-9'
  | '10-11'
  | '12-13'
  | '14-15'
  | '16-30_esc4-9'
  | '16-30_esc10-24'
  | '31-55_esc4-9'
  | '31-55_esc10-24'
  | '56-65_esc10-24'
  | '66-80_esc10-24'

/** Rangos de los códigos 1 a 5. `null`: ese código no existe en la fila. */
export type FilaA = readonly (Rango | null)[]

/** Natural y normalizada. `null`: la celda está en blanco en el manual. */
export type FilaB = readonly [natural: number, normalizada: number | null]

export interface CeldaPerfil {
  impreso: string
  min: number | null
  max: number | null
}

export interface GrupoNormativo {
  id: IdGrupo
  edad: readonly [number, number]
  /** `null` en menores de 16 años. */
  escolaridad: readonly [number, number] | null
  sumandos: Record<
    Area,
    { codificadas: readonly Variable[]; naturales_directas: readonly Variable[] }
  >
  tablaA: Partial<Record<Variable, FilaA>>
  tablaB: Record<Columna, readonly FilaB[]>
  /** Puntuación normalizada de 1 a 19 y el rango natural impreso en su celda. */
  perfil: Partial<Record<Variable, Record<string, CeldaPerfil>>>
}

export interface Errata {
  tabla: string
  grupo: IdGrupo
  variable: Variable | Columna
  impreso: string
  propuesto: string | null
  tipo: string
  motivo: string
}

/** Un escalón de una escala de clasificación. `null` en un extremo: queda abierto. */
export interface Escalon {
  min: number | null
  max: number | null
  nivel: Nivel
}

export interface CasoEsperado {
  natural: Record<Columna, number>
  normalizada: Record<Columna, number>
  clasificacion: Record<Columna, Nivel>
}

export interface CasoDePrueba {
  grupo: IdGrupo
  edad: number
  escolaridad: number | null
  naturales: Partial<Record<Variable, number>>
  esperado: CasoEsperado
}

/** Forma de `banfe2_datos.json`. */
export interface DatosBanfe {
  clasificacion_totales: readonly Escalon[]
  clasificacion_perfil: readonly Escalon[]
  grupos: readonly GrupoNormativo[]
  juego_cartas: {
    bloques: readonly { puntos: number; castigo: number; secuencia: readonly (0 | 1)[] }[]
  }
  erratas: readonly Errata[]
  caso_manual: CasoDePrueba & {
    impreso_en_manual: Omit<CasoEsperado, 'clasificacion'>
    notas: readonly string[]
  }
  casos_prueba: readonly CasoDePrueba[]
}
