import { CON_FICHA, FICHAS, NOMBRE_DE_PARTE } from '../contenido/fichas'
import { REGLAS, type IdRegla } from '../contenido/reglas'
import { LECCIONES, type LeccionSituada } from '../contenido/teoria'
import type { Capitulo, IdSubprueba, Pantalla, Parte } from '../contenido/tipos'
import { NIVELES, type Comparacion, type Nivel } from '../practica/tipos'
import type { Estudio, Intento } from './base'

export interface Avance {
  hechas: number
  total: number
}

export interface Progreso extends Record<Parte, Avance> {
  practica: Avance
}

export const PARTES: readonly Parte[] = ['teoria', 'consigna', 'calificacion']

export const NOMBRE_DE_NIVEL: Record<Nivel, string> = {
  demostracion: 'Demostración',
  guiada: 'Práctica guiada',
  reto: 'Reto',
}

export const claveDePantalla = (subprueba: IdSubprueba, pantalla: string) =>
  `${subprueba}/${pantalla}`

export const claveDeLeccion = (leccion: string) => `teoria/${leccion}`

export function nivelesHechos(estudio: Estudio, subprueba: IdSubprueba, caso?: string): Nivel[] {
  return NIVELES.filter((nivel) =>
    estudio.intentos.some(
      (intento) =>
        intento.terminado &&
        intento.subprueba === subprueba &&
        intento.nivel === nivel &&
        (caso === undefined || intento.caso === caso),
    ),
  )
}

/** La práctica guiada que se dejó a medias, si ya se había avanzado algo. */
export function pendienteDe(
  { intentos }: Pick<Estudio, 'intentos'>,
  subprueba: IdSubprueba,
  caso: string,
): Intento | null {
  const suyos = intentos.filter(
    (intento) =>
      intento.nivel === 'guiada' && intento.subprueba === subprueba && intento.caso === caso,
  )
  const [ultimo] = suyos.sort((a, b) => b.fecha.localeCompare(a.fecha))
  return ultimo && !ultimo.terminado && (ultimo.pausa?.paso ?? 0) > 0 ? ultimo : null
}

/** El último reto terminado de un caso, para volver a ver la comparación. */
export function ultimoReto(
  { intentos }: Pick<Estudio, 'intentos'>,
  subprueba: IdSubprueba,
  caso: string,
): Intento | undefined {
  return intentos
    .filter((uno) => uno.reto && uno.subprueba === subprueba && uno.caso === caso)
    .sort((a, b) => b.fecha.localeCompare(a.fecha))[0]
}

/** Teoría, consigna y calificación se dan por hechas al leerlas; la práctica, por niveles. */
export function progresoDe(estudio: Estudio, subprueba: IdSubprueba): Progreso {
  const { pantallas } = FICHAS[subprueba]
  const avance = (parte: Parte): Avance => {
    const suyas = pantallas.filter((pantalla) => pantalla.parte === parte)
    const leidas = suyas.filter(({ id }) => estudio.vistas[claveDePantalla(subprueba, id)])
    return { hechas: leidas.length, total: suyas.length }
  }
  return {
    teoria: avance('teoria'),
    consigna: avance('consigna'),
    calificacion: avance('calificacion'),
    practica: { hechas: nivelesHechos(estudio, subprueba).length, total: NIVELES.length },
  }
}

/** Lecciones leídas de un capítulo. */
export function progresoDeCapitulo({ vistas }: Estudio, { lecciones }: Capitulo): Avance {
  const leidas = lecciones.filter(({ id }) => vistas[claveDeLeccion(id)])
  return { hechas: leidas.length, total: lecciones.length }
}

export interface PorRepetir {
  regla: IdRegla
  /** Fallos en total, para poner primero lo que más se repite. */
  fallos: number
  aciertos: number
  /** El último intento en que falló: es el que se propone repetir. */
  intento: Intento
}

/**
 * Reglas que conviene volver a practicar: las que salieron mal la última vez que se pusieron
 * a prueba. Al resolverlas bien, salen de la lista.
 */
export function porRepetir({ intentos }: Estudio): PorRepetir[] {
  const enOrden = [...intentos].sort((a, b) => a.fecha.localeCompare(b.fecha))
  return (Object.keys(REGLAS) as IdRegla[])
    .flatMap((regla) => {
      const suyos = enOrden.filter(({ reglas }) => reglas[regla])
      const ultimo = suyos.at(-1)
      if (!ultimo?.reglas[regla]?.mal) return []
      const { fallos, aciertos } = historialDe({ intentos }, regla)
      return [{ regla, fallos, aciertos, intento: ultimo }]
    })
    .sort((a, b) => b.fallos - a.fallos || b.intento.fecha.localeCompare(a.intento.fecha))
}

export function historialDe(
  { intentos }: Pick<Estudio, 'intentos'>,
  regla: IdRegla,
): { fallos: number; aciertos: number } {
  return intentos.reduce(
    ({ fallos, aciertos }, { reglas }) => ({
      fallos: fallos + (reglas[regla]?.mal ?? 0),
      aciertos: aciertos + (reglas[regla]?.bien ?? 0),
    }),
    { fallos: 0, aciertos: 0 },
  )
}

/** Lo que deja un reto en el registro de errores. */
export function reglasDeComparacion({ diferencias, aciertos }: Comparacion): Intento['reglas'] {
  const reglas: Intento['reglas'] = {}
  for (const regla of Object.keys(aciertos) as IdRegla[]) {
    reglas[regla] = { bien: aciertos[regla] ?? 0, mal: 0 }
  }
  for (const { regla, tambien = [] } of diferencias) {
    for (const una of [regla, ...tambien]) {
      const { bien, mal } = reglas[una] ?? { bien: 0, mal: 0 }
      reglas[una] = { bien, mal: mal + 1 }
    }
  }
  return reglas
}

export type SiguientePaso =
  | ({ tipo: 'leccion' } & LeccionSituada)
  | { tipo: 'leer'; subprueba: IdSubprueba; pantalla: Pantalla; parte: string }
  | { tipo: 'practicar'; subprueba: IdSubprueba; nivel: Nivel }
  | { tipo: 'repetir'; repetir: PorRepetir }

/**
 * Ruta sugerida: los capítulos 1 y 2; cada subprueba, con su ficha y sus tres niveles; y los
 * capítulos 3 y 4, que explican qué valen los números. Al final, lo que haya por repetir.
 */
export function siguientePaso(estudio: Estudio): SiguientePaso | null {
  const leccionQueFalta = (momento: Capitulo['momento']): SiguientePaso | null => {
    const falta = LECCIONES.find(
      ({ capitulo, leccion }) =>
        capitulo.momento === momento && !estudio.vistas[claveDeLeccion(leccion.id)],
    )
    return falta ? { tipo: 'leccion', ...falta } : null
  }

  const antes = leccionQueFalta('antes')
  if (antes) return antes
  for (const subprueba of CON_FICHA) {
    const pantalla = FICHAS[subprueba].pantallas.find(
      ({ id }) => !estudio.vistas[claveDePantalla(subprueba, id)],
    )
    if (pantalla) {
      return { tipo: 'leer', subprueba, pantalla, parte: NOMBRE_DE_PARTE[pantalla.parte] }
    }
    const hechos = nivelesHechos(estudio, subprueba)
    const nivel = NIVELES.find((uno) => !hechos.includes(uno))
    if (nivel) return { tipo: 'practicar', subprueba, nivel }
  }
  const despues = leccionQueFalta('despues')
  if (despues) return despues
  const [repetir] = porRepetir(estudio)
  return repetir ? { tipo: 'repetir', repetir } : null
}
