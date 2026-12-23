import {
  calificarLista,
  ENSAYOS_DE_METAMEMORIA,
  ENSAYOS_POR_LISTA,
  LISTAS,
  type NumeroDeLista,
  type OpcionDeRefran,
} from '../motor'
import { ensayosDeCartas } from './calcular'
import { claveDe, ensayosDe } from './ensayos'
import type { Corte, Hojas } from './hojas'

/** Cambia las cartas anotadas. Una clase ya elegida sigue solo si su carta plantea la misma duda. */
export function conCartas(
  hoja: Hojas['cartas'],
  anotadas: Hojas['cartas']['anotadas'],
): Hojas['cartas'] {
  const dudas = (cuales: Hojas['cartas']['anotadas']) =>
    ensayosDeCartas({ ...hoja, anotadas: cuales }).ensayos.map(({ letras, clases }) =>
      JSON.stringify([letras, clases]),
    )
  const [antes, ahora] = [dudas(hoja.anotadas), dudas(anotadas)]
  const siguen = Object.entries(hoja.clases).filter(([numero]) => {
    const lugar = Number(numero) - 1
    return antes[lugar] === ahora[lugar]
  })
  return { ...hoja, anotadas, clases: Object.fromEntries(siguen) }
}

/** Quita un grupo. Los que se juntaban con él vuelven a ir solos. */
export function sinGrupo({ grupos }: Hojas['semanticas'], lugar: number): Hojas['semanticas'] {
  return {
    grupos: grupos
      .filter((_, i) => i !== lugar)
      .map((grupo) => {
        const { repite } = grupo
        if (repite === null || repite < lugar) return grupo
        return { ...grupo, repite: repite === lugar ? null : repite - 1 }
      }),
  }
}

/** Las palabras que leyó. Lo marcado más allá deja de existir: no llegó hasta ahí. */
export function leyoHasta(hoja: Hojas['stroop-a'], leidas: number): Hojas['stroop-a'] {
  const marcas = Object.entries(hoja.marcas).filter(([indice]) => Number(indice) < leidas)
  return { ...hoja, leidas, marcas: Object.fromEntries(marcas) }
}

/**
 * Lo que pasa al pulsar la letra de un refrán: se rodea; otra vez, queda tachada, como la que dijo
 * primero y cambió; una tercera la deja en blanco.
 */
export function pulsarLetra(
  hoja: Hojas['refranes'],
  numero: number,
  letra: OpcionDeRefran,
): Hojas['refranes'] {
  const lugar = numero - 1
  const con = (letras: Hojas['refranes']['elegidas'], una: OpcionDeRefran | null) =>
    letras.map((suya, i) => (i === lugar ? una : suya))
  if (hoja.tachadas[lugar] === letra) return { ...hoja, tachadas: con(hoja.tachadas, null) }
  if (hoja.elegidas[lugar] !== letra) return { ...hoja, elegidas: con(hoja.elegidas, letra) }
  return {
    ...hoja,
    elegidas: con(hoja.elegidas, null),
    tachadas: con(hoja.tachadas, letra),
  }
}

/**
 * Si se cortó, duró lo que marca el límite, salvo que se haya escrito otra cosa. Al desdecirse, el
 * tiempo que se puso así se va con el corte.
 */
export function tiempoAlCortar(corte: Corte, tiempo: number | null, limite: number | null) {
  if (corte === 'por-decidir') return tiempo ?? limite
  return corte === null && tiempo === limite ? null : tiempo
}

/** El ensayo que toca en las listas que se piden: cada una se deja al lograrla o tras el quinto. */
export function queSigueEnOrdenamiento(
  hoja: Hojas['ordenamiento'],
  pedidas: readonly NumeroDeLista[],
): string | null {
  for (const lista of pedidas) {
    const ensayos = ensayosDe(hoja, lista)
    const lograda = calificarLista(LISTAS[lista], ensayos).ensayo > 0
    if (!lograda && ensayos.length < ENSAYOS_POR_LISTA) return claveDe(lista, ensayos.length + 1)
  }
  return null
}

/** En Metamemoria siempre son cinco, aunque recuerde todas antes. */
export function queSigueEnMetamemoria(hoja: Hojas['metamemoria']): string | null {
  const claves = Array.from({ length: ENSAYOS_DE_METAMEMORIA }, (_, i) => claveDe(1, i + 1))
  return claves.find((clave) => hoja.ensayos[clave] === undefined) ?? null
}
