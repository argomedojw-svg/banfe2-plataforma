import { DATOS } from './datos'
import type { Escalon, Nivel } from './tipos'

/**
 * Un resultado puede quedar fuera de lo impreso. Entonces solo se sabe de qué lado cae, y
 * no se extrapola: `menor` es «por debajo de `limite`» y `mayor`, «por encima».
 */
export type FueraDeTabla = { tipo: 'menor' | 'mayor'; limite: number }

export type Normalizada = { tipo: 'exacta'; valor: number } | FueraDeTabla

/** Nivel del perfil, de 1 a 19. `desde` y `hasta` difieren si el valor cae en dos celdas. */
export type NivelPerfil = { tipo: 'celda'; desde: number; hasta: number } | FueraDeTabla

/** Niveles de la escala que toca el tramo. `null` en un extremo: queda abierto. */
function nivelesDelTramo(
  escala: readonly Escalon[],
  desde: number | null,
  hasta: number | null,
): Nivel[] {
  return escala
    .filter(
      ({ min, max }) =>
        (hasta === null || min === null || min <= hasta) &&
        (desde === null || max === null || max >= desde),
    )
    .map(({ nivel }) => nivel)
}

function tramoFuera({ tipo, limite }: FueraDeTabla): [number | null, number | null] {
  return tipo === 'menor' ? [null, limite - 1] : [limite + 1, null]
}

/** Devuelve varios niveles solo si lo impreso no permite decidir entre ellos. */
export function clasificarTotal(normalizada: Normalizada): Nivel[] {
  const [desde, hasta] =
    normalizada.tipo === 'exacta'
      ? [normalizada.valor, normalizada.valor]
      : tramoFuera(normalizada)
  return nivelesDelTramo(DATOS.clasificacion_totales, desde, hasta)
}

/** Los niveles del perfil impreso. */
export const [PEOR_NIVEL, MEJOR_NIVEL] = [1, 19]

export function clasificarPerfil(nivel: NivelPerfil): Nivel[] {
  const [desde, hasta] = nivel.tipo === 'celda' ? [nivel.desde, nivel.hasta] : tramoFuera(nivel)
  // Más allá del 1 o del 19 no hay otro tramo: sigue siendo el del extremo.
  return nivelesDelTramo(
    DATOS.clasificacion_perfil,
    desde && Math.min(desde, MEJOR_NIVEL),
    hasta === null ? null : Math.max(hasta, PEOR_NIVEL),
  )
}

export function escribirFuera({ tipo, limite }: FueraDeTabla): string {
  return tipo === 'menor' ? `por debajo de ${limite}` : `por encima de ${limite}`
}

export function escribirNormalizada(normalizada: Normalizada): string {
  return normalizada.tipo === 'exacta' ? `${normalizada.valor}` : escribirFuera(normalizada)
}

export function escribirNivelPerfil(nivel: NivelPerfil): string {
  if (nivel.tipo !== 'celda') return escribirFuera(nivel)
  return nivel.desde === nivel.hasta ? `${nivel.desde}` : `entre ${nivel.desde} y ${nivel.hasta}`
}
