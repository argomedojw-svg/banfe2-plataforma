import type { Variable } from '../motor'
import type { IdCita } from './citas'
import type { IdRegla } from './reglas'

/** De dónde sale una afirmación. */
export type Fuente =
  | { obra: 'manual'; capitulo: 1 | 2 | 3 | 4; seccion: string; parte?: string }
  | { obra: 'manual'; capitulo: 'A' | 'B'; seccion: string }
  | { obra: 'protocolo' | 'láminas' | 'tarjetas'; seccion: string }

export interface Cita {
  /** Copia exacta del manual. Una prueba la busca en el Word. */
  texto: string
  fuente: Fuente
}

/**
 * Las piezas con las que se escribe una ficha. Cada una lleva su fuente o dice que no la
 * tiene: un bloque sin una de las dos cosas no compila.
 */
export type Bloque =
  | { tipo: 'cita'; cita: IdCita }
  /** Lo que se dice en voz alta, palabra por palabra. */
  | { tipo: 'consigna'; cuando: string; cita: IdCita }
  | { tipo: 'resumen'; texto: string; fuente: Fuente }
  | { tipo: 'datos'; filas: readonly (readonly [nombre: string, dato: string])[]; fuente: Fuente }
  /** No viene del manual. */
  | { tipo: 'nota'; texto: string }
  /** Tampoco viene del manual, y dice en qué falla. */
  | { tipo: 'analogia'; texto: string; limite: string }
  | { tipo: 'silencio'; silencio: IdSilencio }
  | {
      tipo: 'contradiccion'
      lecturas: readonly { texto: string; fuente: Fuente }[]
      /** Cuál sigue la aplicación, y por qué. */
      manda: string
    }
  | { tipo: 'figura'; figura: IdFigura; pie: string; fuente: Fuente }
  /** Reglas en las que es fácil fallar. La lista es nota didáctica; cada regla, del manual. */
  | { tipo: 'reglas'; reglas: readonly IdRegla[] }
  /** Se escriben desde los datos: qué puntuaciones pasan a la hoja de resumen y sus códigos. */
  | { tipo: 'areas' }
  | { tipo: 'codigos'; variables: readonly Variable[] }
  /** Una aplicación simulada ya calificada, calculada por el motor. */
  | { tipo: 'ejemplo'; caso: string }

/** Dibujos que acompañan a una explicación. */
export type IdFigura =
  | 'laberintos'
  | 'laberintos-registro'
  | 'lamina-2'
  | 'tarjetas'
  | 'signos'
  | 'cartas-acierto'
  | 'cartas-subrayado'
  | 'cartas-equis'
  | 'cartas-perseveracion'
  | 'cartas-diferida'
  | 'cartas-mantenimiento'
  | 'cartas-doble'

/** Situaciones que el manual no resuelve. */
export type IdSilencio = keyof typeof import('./silencios').SILENCIOS

/** Las tres partes en que se divide el estudio de una ficha. */
export type Parte = 'teoria' | 'consigna' | 'calificacion'

export interface Pantalla {
  id: string
  titulo: string
  parte: Parte
  bloques: readonly Bloque[]
  /** Lo que se abre con un clic: el detalle completo. */
  detalle?: { titulo: string; bloques: readonly Bloque[] }
}

export type IdSubprueba = 'laberintos' | 'cartas'

export interface Ficha {
  subprueba: IdSubprueba
  pantallas: readonly Pantalla[]
}

const ABREVIATURA = { protocolo: 'Protocolo', láminas: 'Láminas', tarjetas: 'Tarjetas' } as const

/** «Manual, cap. 4, «Laberintos», Registro». */
export function escribirFuente(fuente: Fuente): string {
  if (fuente.obra !== 'manual') return `${ABREVIATURA[fuente.obra]}, ${fuente.seccion}`
  if (fuente.capitulo === 'A' || fuente.capitulo === 'B') {
    return `Manual, apéndice ${fuente.capitulo}, ${fuente.seccion}`
  }
  const { capitulo, seccion, parte } = fuente as Extract<Fuente, { capitulo: 1 | 2 | 3 | 4 }>
  return `Manual, cap. ${capitulo}, «${seccion}»${parte ? `, ${parte}` : ''}`
}
