import { PASOS_DE_CALIFICAR, type Alcance, type PasoDeCalificar, type Respuestas } from '../practica/laboratorio/corregir'
import type { Intento } from './base'

export type Marcador = Readonly<Record<PasoDeCalificar, { bien: number; mal: number }>>

/** Un protocolo que se está calificando, o que ya se corrigió. */
export interface Laboratorio {
  alcance: Alcance
  respuestas: Respuestas
  /** Al corregir: cuánto salió bien y mal en cada paso. */
  marcador?: Marcador
}

export type IntentoDeLaboratorio = Intento & { caso: string; laboratorio: Laboratorio }

/** Los protocolos en que ya se escribió algo, del último al primero. */
export function protocolosDe(intentos: readonly Intento[]): IntentoDeLaboratorio[] {
  return intentos
    .filter((uno): uno is IntentoDeLaboratorio => Boolean(uno.laboratorio?.respuestas.grupo))
    .sort((a, b) => b.fecha.localeCompare(a.fecha))
}

/** Lo que salió bien y mal en cada paso, sumando los protocolos corregidos. */
export function sumarMarcadores(intentos: readonly Intento[]): Marcador | null {
  const marcadores = intentos.flatMap(({ laboratorio }) => laboratorio?.marcador ?? [])
  if (marcadores.length === 0) return null
  return Object.fromEntries(
    PASOS_DE_CALIFICAR.map((paso) => [
      paso,
      marcadores.reduce(
        ({ bien, mal }, uno) => ({ bien: bien + uno[paso].bien, mal: mal + uno[paso].mal }),
        { bien: 0, mal: 0 },
      ),
    ]),
  ) as unknown as Marcador
}
