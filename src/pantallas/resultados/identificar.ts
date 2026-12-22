import type { EvaluacionGuardada } from '../../almacen/evaluacion'
import { describirGrupo, type ResultadoConBaremo } from '../../motor'
import { escribirDia } from '../../ui/textos'

/** De quién es una hoja impresa: cada una sale suelta y tiene que decirlo. */
export function identificar(
  { persona, fecha }: EvaluacionGuardada,
  { grupo }: ResultadoConBaremo,
): string {
  return [persona, fecha && escribirDia(fecha), describirGrupo(grupo)].filter(Boolean).join(' · ')
}
