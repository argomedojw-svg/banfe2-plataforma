import type { IdCita } from '../contenido/citas'
import type { IdSubprueba } from '../contenido/tipos'
import { LABERINTO_EN_BLANCO } from '../detalle/hojas'
import { anotarHoja, escribirNaturales, type Registro } from '../detalle/registro'
import {
  LIMITE_DE_FLUIDEZ,
  LIMITE_DE_SEMANTICAS,
  LIMITE_DEL_JUEGO,
  limiteDeTiempo,
  type Variable,
} from '../motor'

type NumeroDeLaberinto = 1 | 2 | 3 | 4 | 5

export interface Cronometro {
  /** Con este nombre se guarda en la evaluación: no se cambia. */
  id: string
  /** `null` si la subprueba tiene uno solo. */
  rotulo: string | null
  /** Segundos. */
  limite: (edad: number) => number
  cita: IdCita
  /** Dónde se anota lo que marca. `null`: solo dice cuándo termina, no es una puntuación. */
  destino:
    | { tipo: 'casilla'; variable: Variable }
    /** El promedio lo calcula la hoja, así que cada laberinto se anota en su fila. */
    | { tipo: 'laberinto'; numero: NumeroDeLaberinto }
    | null
}

const deCasilla = (variable: Variable, cita: IdCita, rotulo: string | null = null): Cronometro => ({
  id: variable,
  rotulo,
  limite: (edad) => limiteDeTiempo(variable, edad)!,
  cita,
  destino: { tipo: 'casilla', variable },
})

const deLimite = (id: string, segundos: number, cita: IdCita): Cronometro => ({
  id,
  rotulo: null,
  limite: () => segundos,
  cita,
  destino: null,
})

/** Los de cada subprueba, en el orden en que se usan. */
export const CRONOMETROS: Readonly<Record<IdSubprueba, readonly Cronometro[]>> = {
  laberintos: ([1, 2, 3, 4, 5] as const).map((numero) => ({
    id: `laberinto_${numero}`,
    rotulo: `Laberinto ${numero}`,
    limite: (edad) => limiteDeTiempo('laberintos_tiempo', edad)!,
    cita: 'laberintos.tiempo',
    destino: { tipo: 'laberinto', numero },
  })),
  senalamiento: [deCasilla('senalamiento_tiempo', 'senalamiento.limite')],
  ordenamiento: [],
  resta: [
    deCasilla('resta40_tiempo', 'resta.limite', 'A: 40 − 3'),
    deCasilla('resta100_tiempo', 'resta.limite', 'B: 100 − 7'),
  ],
  suma: [deCasilla('suma_tiempo', 'suma.limite')],
  cartas: [deCasilla('cartas_tiempo', 'cartas.tiempo')],
  semanticas: [deLimite('semanticas', LIMITE_DE_SEMANTICAS, 'semanticas.limite')],
  'stroop-a': [deCasilla('stroopA_tiempo', 'stroop-a.limite')],
  fluidez: [deLimite('fluidez', LIMITE_DE_FLUIDEZ, 'fluidez.limite')],
  juego: [deLimite('juego', LIMITE_DEL_JUEGO, 'juego.limite')],
  refranes: [deCasilla('refranes_tiempo', 'refranes.limite')],
  hanoi: [
    deCasilla('hanoi3_tiempo', 'hanoi.limite', '3 discos'),
    deCasilla('hanoi4_tiempo', 'hanoi.limite', '4 discos'),
  ],
  metamemoria: [],
  visoespacial: [],
  'stroop-b': [deCasilla('stroopB_tiempo', 'stroop-b.limite')],
}

/** Las que no se cronometran, con lo que dice el manual. */
export const SIN_LIMITE: { readonly [K in IdSubprueba]?: IdCita } = {
  ordenamiento: 'ordenamiento.sin-limite',
  metamemoria: 'metamemoria.sin-limite',
  visoespacial: 'visoespacial.sin-limite',
}

/** Los que hacen falta en un grupo: con 8 años no hay torre de cuatro discos. */
export const cronometrosDe = (
  subprueba: IdSubprueba,
  seAplica: (variable: Variable) => boolean,
): readonly Cronometro[] =>
  CRONOMETROS[subprueba].filter(
    ({ destino }) => destino?.tipo !== 'casilla' || seAplica(destino.variable),
  )

/** Segundos enteros, con la regla del manual: menos de medio baja y más de medio sube. */
export const enSegundos = (milisegundos: number): number => Math.round(milisegundos / 1000)

/** El tiempo que ya está anotado donde iría este. `null` si no hay ninguno. */
export function tiempoAnotado({ naturales, detalle }: Registro, { destino }: Cronometro) {
  if (destino === null) return null
  if (destino.tipo === 'laberinto') {
    return detalle.laberintos?.filas[destino.numero]?.segundos ?? null
  }
  return naturales[destino.variable] ?? null
}

/** Pasa el tiempo a su casilla o a la fila de su laberinto. */
export function anotarTiempo(
  registro: Registro,
  { destino }: Cronometro,
  segundos: number,
): Registro {
  if (destino === null) return registro
  if (destino.tipo === 'casilla') {
    return escribirNaturales(registro, { [destino.variable]: segundos })
  }
  const filas = registro.detalle.laberintos?.filas ?? {}
  const fila = filas[destino.numero] ?? LABERINTO_EN_BLANCO
  return anotarHoja(registro, 'laberintos', {
    filas: { ...filas, [destino.numero]: { ...fila, segundos } },
  })
}
