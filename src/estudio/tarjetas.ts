/** Días hasta que una tarjeta vuelve, según su caja. Saberla la sube una caja. */
export const INTERVALOS = [0, 1, 2, 4, 8, 16] as const

/** Desde esta caja se da por aprendida: ya se recordó varias veces, cada vez más separadas. */
export const CAJA_APRENDIDA = 3

export const NUEVAS_POR_DIA = 10
export const POR_SESION = 30

/** Lo que dice quien repasa, después de ver la respuesta. */
export type Recuerdo = 'no' | 'dudando' | 'si'

/** Cómo va una tarjeta. Las fechas son días del calendario local, AAAA-MM-DD. */
export interface Repaso {
  caja: number
  /** El día en que vuelve a tocar. */
  toca: string
  /** El día en que se vio por primera vez, para no pasarse de nuevas. */
  desde: string
  /** El último día en que se vio. */
  visto: string
}

export function sumarDias(dia: string, dias: number): string {
  const fecha = new Date(`${dia}T00:00:00Z`)
  fecha.setUTCDate(fecha.getUTCDate() + dias)
  return fecha.toISOString().slice(0, 10)
}

/** Cómo queda una tarjeta tras repasarla. */
export function repasar(antes: Repaso | undefined, recuerdo: Recuerdo, hoy: string): Repaso {
  // Recordarla antes de que toque no demuestra que dure más: ni sube ni se aplaza.
  if (antes && hoy < antes.toca && recuerdo !== 'no') return { ...antes, visto: hoy }
  const caja = antes?.caja ?? 0
  const nueva =
    recuerdo === 'no'
      ? 0
      : recuerdo === 'dudando'
        ? Math.max(1, caja)
        : Math.min(caja + 1, INTERVALOS.length - 1)
  return {
    caja: nueva,
    toca: sumarDias(hoy, INTERVALOS[nueva]!),
    desde: antes?.desde ?? hoy,
    visto: hoy,
  }
}

type Repasos = Readonly<Record<string, Repaso>>

export interface Recuento {
  total: number
  /** Las que ya se vieron alguna vez. */
  vistas: number
  aprendidas: number
  /** Las que ya se vieron y vuelven hoy, o quedaron atrasadas. */
  vuelven: number
}

export function contarTarjetas(ids: readonly string[], repasos: Repasos, hoy: string): Recuento {
  const suyos = ids.flatMap((id) => repasos[id] ?? [])
  return {
    total: ids.length,
    vistas: suyos.length,
    aprendidas: suyos.filter(({ caja }) => caja >= CAJA_APRENDIDA).length,
    vuelven: suyos.filter(({ toca }) => toca <= hoy).length,
  }
}

/** El día en que vuelve la primera de estas tarjetas, si alguna espera. */
export function proximoDia(ids: readonly string[], repasos: Repasos): string | null {
  return ids.flatMap((id) => repasos[id]?.toca ?? []).sort()[0] ?? null
}

export interface Sesion {
  /** Las que vuelven, primero las más atrasadas. */
  vuelven: string[]
  /** Las que se ven por primera vez, en el orden en que llegan. */
  nuevas: string[]
}

/**
 * Lo que toca hoy de estas tarjetas. Primero lo que vuelve: aprender cosas nuevas mientras se
 * olvidan las de antes no adelanta. `deMas`: nuevas que se piden por encima del cupo del día.
 */
export function sesionDeHoy(
  ids: readonly string[],
  repasos: Repasos,
  hoy: string,
  deMas = 0,
): Sesion {
  const vuelven = ids
    .filter((id) => repasos[id] && repasos[id].toca <= hoy)
    .sort(
      (a, b) =>
        repasos[a]!.toca.localeCompare(repasos[b]!.toca) || repasos[a]!.caja - repasos[b]!.caja,
    )
    .slice(0, POR_SESION)
  const empezadasHoy = Object.values(repasos).filter(({ desde }) => desde === hoy).length
  const cupo = Math.max(0, NUEVAS_POR_DIA - empezadasHoy) + deMas
  const nuevas = ids
    .filter((id) => !repasos[id])
    .slice(0, Math.min(cupo, POR_SESION - vuelven.length))
  return { vuelven, nuevas }
}
