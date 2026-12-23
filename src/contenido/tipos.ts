import type { Variable } from '../motor'
import type { IdCita } from './citas'
import type { IdRegla } from './reglas'

/** De dónde sale una afirmación. */
export type Fuente =
  | { obra: 'manual'; capitulo: 1 | 2 | 3 | 4; seccion: string; parte?: string }
  | { obra: 'manual'; capitulo: 'A' | 'B'; seccion: string }
  | { obra: 'protocolo' | 'láminas' | 'tarjetas' | 'perfiles'; seccion: string }

/** Para la figura que no viene del manual: se dice donde iría la fuente. */
export const NOTA_DIDACTICA = 'Nota didáctica'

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
  /** Dos o tres listas, una al lado de otra, para comparar. */
  | {
      tipo: 'columnas'
      columnas: readonly { titulo: string; puntos: readonly string[] }[]
      fuente: Fuente
    }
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
  | { tipo: 'figura'; figura: IdFigura; pie: string; fuente: Fuente | typeof NOTA_DIDACTICA }
  /** Las tres áreas y qué subprueba pasa a cada una. Se elige un área y responde el dibujo. */
  | { tipo: 'esquema' }
  /** Las fichas donde se ve lo que se acaba de leer. */
  | { tipo: 'subpruebas'; rotulo: string; subpruebas: readonly IdSubprueba[]; fuente: Fuente }
  | { tipo: 'enlace'; texto: string; ruta: string }
  /** Reglas en las que es fácil fallar. La lista es nota didáctica; cada regla, del manual. */
  | { tipo: 'reglas'; reglas: readonly IdRegla[] }
  /** Se escriben desde los datos: qué puntuaciones pasan a la hoja de resumen y sus códigos. */
  | { tipo: 'areas' }
  | { tipo: 'codigos'; variables: readonly Variable[] }
  /** Una aplicación simulada ya calificada, calculada por el motor. */
  | { tipo: 'ejemplo'; caso: string }

/** Los que no hablan de una subprueba en concreto: con estos se escribe una lección. */
export type BloqueDeTeoria = Exclude<
  Bloque,
  { tipo: 'consigna' | 'reglas' | 'areas' | 'codigos' | 'ejemplo' }
>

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
  | 'lamina-1'
  | 'senalamiento-ejemplo'
  | 'contiguas'
  | 'listas-de-palabras'
  | 'ordenamiento-ejemplo'
  | 'secuencias'
  | 'visoespacial-ejemplo'
  | 'resta-hoja'
  | 'resta-ejemplo'
  | 'suma-hoja'
  | 'suma-ejemplo'
  | 'stroop-efecto'
  | 'lamina-4'
  | 'stroop-a-hoja'
  | 'stroop-errores'
  | 'lamina-5'
  | 'stroop-b-hoja'
  | 'lamina-3'
  | 'semanticas-hoja'
  | 'semanticas-repetida'
  | 'fluidez-hoja'
  | 'fluidez-edades'
  | 'refranes-hoja'
  | 'refranes-puntos'
  | 'juego-mesa'
  | 'juego-registro'
  | 'juego-calificacion'
  | 'hanoi-inicio-fin'
  | 'hanoi-minimo'
  | 'hanoi-errores'
  | 'metamemoria-hoja'
  | 'metamemoria-errores'
  | 'regiones'
  | 'maduracion'
  | 'mapa-conceptual'
  | 'grupos'
  | 'de-cada-mil'
  | 'quien-hace-cada-una'
  | 'camino-del-numero'
  | 'dos-reglas'
  | 'sensibilidad'
  | 'caso-del-manual'

/** Situaciones que el manual no resuelve. */
export type IdSilencio = keyof typeof import('./silencios').SILENCIOS

export interface Silencio {
  /** La situación que el manual no resuelve. */
  situacion: string
  /** Qué se hace en las prácticas de esta aplicación. */
  aqui: string
  /** Una salida razonada. No viene del manual, y se muestra con ese rótulo. */
  nota: string
}

export interface Regla {
  nombre: string
  /** Qué hay que hacer, en una frase. */
  hacer: string
  /** Cómo se suele fallar. No viene del manual: es nota didáctica. */
  fallo: string
  cita: IdCita
  /** Pantalla de la ficha que la explica. */
  pantalla: string
}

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

/** En el orden del protocolo. */
export type IdSubprueba =
  | 'laberintos'
  | 'senalamiento'
  | 'ordenamiento'
  | 'resta'
  | 'suma'
  | 'cartas'
  | 'semanticas'
  | 'stroop-a'
  | 'fluidez'
  | 'juego'
  | 'refranes'
  | 'hanoi'
  | 'metamemoria'
  | 'visoespacial'
  | 'stroop-b'

export interface Ficha {
  subprueba: IdSubprueba
  pantallas: readonly Pantalla[]
}

/** Una pantalla de teoría: un solo concepto. */
export interface Leccion {
  id: string
  titulo: string
  bloques: readonly BloqueDeTeoria[]
  detalle?: { titulo: string; bloques: readonly BloqueDeTeoria[] }
}

export interface Capitulo {
  numero: 1 | 2 | 3 | 4
  nombre: string
  /** De qué tratan sus lecciones, en una línea. */
  trata: string
  /** En la ruta sugerida, qué mide la batería va antes de las subpruebas, y qué valen sus números, después. */
  momento: 'antes' | 'despues'
  lecciones: readonly Leccion[]
}

const OBRAS = {
  protocolo: 'Protocolo',
  láminas: 'Láminas',
  tarjetas: 'Tarjetas',
  perfiles: 'Perfiles de ejecución',
} as const

/** «Manual, cap. 4, «Laberintos», Registro». */
export function escribirFuente(fuente: Fuente): string {
  if (fuente.obra !== 'manual') return `${OBRAS[fuente.obra]}, ${fuente.seccion}`
  if (fuente.capitulo === 'A' || fuente.capitulo === 'B') {
    return `Manual, apéndice ${fuente.capitulo}, ${fuente.seccion}`
  }
  const { capitulo, seccion, parte } = fuente as Extract<Fuente, { capitulo: 1 | 2 | 3 | 4 }>
  return `Manual, cap. ${capitulo}, «${seccion}»${parte ? `, ${parte}` : ''}`
}
