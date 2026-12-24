import type { IdSubprueba } from '../contenido/tipos'

/**
 * Un cronómetro guardado. Se restan horas, no se cuentan segundos: marca lo que debe aunque la
 * pestaña quede en segundo plano, se recargue o se cierre.
 */
export interface Reloj {
  /** Milisegundos de los tramos ya terminados. */
  readonly acumulado: number
  /** Cuándo empezó el tramo que corre. `null`: está detenido. */
  readonly desde: number | null
}

/** Un rato seguido de aplicación. Las pausas son los huecos entre dos. */
export interface Sesion {
  readonly desde: string
  /** `null`: sigue abierta. */
  readonly hasta: string | null
}

/** Lo que se anota mientras se aplica. Nada de esto entra en el cálculo del resultado. */
export interface Aplicacion {
  readonly sesiones: readonly Sesion[]
  readonly relojes: Readonly<Record<string, Reloj>>
  /** Lo que se observó de la conducta en cada subprueba. */
  readonly observaciones: { readonly [K in IdSubprueba]?: string }
  /** Lo que afectó a toda la aplicación: ruido, interrupciones, cansancio. */
  readonly incidencias: string
  readonly terminadas: readonly IdSubprueba[]
}

export const SIN_APLICAR: Aplicacion = {
  sesiones: [],
  relojes: {},
  observaciones: {},
  incidencias: '',
  terminadas: [],
}

const PARADO: Reloj = { acumulado: 0, desde: null }

export const relojDe = ({ relojes }: Aplicacion, id: string): Reloj => relojes[id] ?? PARADO

/** Milisegundos que marca. Si alguien atrasa la hora del equipo, no baja de lo acumulado. */
export const transcurrido = ({ acumulado, desde }: Reloj, ahora: number): number =>
  acumulado + (desde === null ? 0 : Math.max(0, ahora - desde))

/** El que está en marcha. Solo corre uno: hay una sola persona delante. */
export const enMarcha = ({ relojes }: Aplicacion): string | null =>
  Object.keys(relojes).find((id) => relojes[id]!.desde !== null) ?? null

const conReloj = (aplicacion: Aplicacion, id: string, reloj: Reloj): Aplicacion => ({
  ...aplicacion,
  relojes: { ...aplicacion.relojes, [id]: reloj },
})

/** Pone uno en marcha, o lo continúa. Si ya corre otro no hace nada: primero hay que detenerlo. */
export function poner(aplicacion: Aplicacion, id: string, ahora: number): Aplicacion {
  if (enMarcha(aplicacion) !== null) return aplicacion
  return conReloj(aplicacion, id, { ...relojDe(aplicacion, id), desde: ahora })
}

export function detener(aplicacion: Aplicacion, id: string, ahora: number): Aplicacion {
  const reloj = relojDe(aplicacion, id)
  if (reloj.desde === null) return aplicacion
  return conReloj(aplicacion, id, { acumulado: transcurrido(reloj, ahora), desde: null })
}

export function ponerACero(aplicacion: Aplicacion, id: string): Aplicacion {
  const { [id]: _, ...relojes } = aplicacion.relojes
  return { ...aplicacion, relojes }
}

export const estaAbierta = ({ sesiones }: Aplicacion): boolean =>
  sesiones.at(-1)?.hasta === null

/** Empieza la aplicación, o la reanuda después de una pausa. */
export const empezar = (aplicacion: Aplicacion, ahora: number): Aplicacion =>
  estaAbierta(aplicacion)
    ? aplicacion
    : {
        ...aplicacion,
        sesiones: [
          ...aplicacion.sesiones,
          { desde: new Date(ahora).toISOString(), hasta: null },
        ],
      }

/** Pausa. Un cronómetro en marcha se detiene con ella: si no, contaría el descanso. */
export function pausar(aplicacion: Aplicacion, ahora: number): Aplicacion {
  const corre = enMarcha(aplicacion)
  const quieta = corre === null ? aplicacion : detener(aplicacion, corre, ahora)
  if (!estaAbierta(quieta)) return quieta
  const { desde } = quieta.sesiones.at(-1)!
  return {
    ...quieta,
    sesiones: [
      ...quieta.sesiones.slice(0, -1),
      { desde, hasta: new Date(ahora).toISOString() },
    ],
  }
}

/** Minutos de aplicación sin contar las pausas. */
export const minutosDe = ({ sesiones }: Aplicacion, ahora: number): number =>
  sesiones.reduce(
    (suma, { desde, hasta }) =>
      suma + Math.max(0, (hasta === null ? ahora : Date.parse(hasta)) - Date.parse(desde)),
    0,
  ) / 60_000

export function marcarTerminada(
  aplicacion: Aplicacion,
  subprueba: IdSubprueba,
  terminada: boolean,
): Aplicacion {
  const otras = aplicacion.terminadas.filter((una) => una !== subprueba)
  return { ...aplicacion, terminadas: terminada ? [...otras, subprueba] : otras }
}

export function observar(
  aplicacion: Aplicacion,
  subprueba: IdSubprueba,
  texto: string,
): Aplicacion {
  const { [subprueba]: _, ...otras } = aplicacion.observaciones
  return {
    ...aplicacion,
    observaciones: texto === '' ? otras : { ...otras, [subprueba]: texto },
  }
}
