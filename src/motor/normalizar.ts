import type { FueraDeTabla, Normalizada } from './clasificar'
import { citarTabla, tablaB } from './datos'
import {
  reunirOpciones,
  resolver,
  estaTomada,
  type DecisionPendiente,
  type DecisionTomada,
  type Eleccion,
  type Elecciones,
} from './decisiones'
import { corregirB, erratasB, tocaNatural, type FilaCorregida } from './erratas'
import type { Columna, Errata, GrupoNormativo } from './tipos'

export type Normalizacion =
  | {
      estado: 'normalizada'
      normalizada: Normalizada
      decision: DecisionTomada | null
      /** Errata que toca esta fila, pero que no cambia el resultado. */
      sinEfecto: Errata | null
    }
  | { estado: 'pendiente'; decision: DecisionPendiente }
  | { estado: 'sin-valor'; decision: DecisionTomada }

/** Dónde queda un natural respecto de la tabla. `null`: está dentro de sus extremos. */
function fueraDe(filas: readonly FilaCorregida[], natural: number): FueraDeTabla | null {
  // Una fila con el natural mal impreso no dice dónde empieza la tabla: el «42» de la B-5
  // haría creer que empieza 313 puntos antes.
  const fiables = filas.filter(({ desplazada }) => !desplazada)
  const primera = fiables[0]
  const ultima = fiables[fiables.length - 1]
  if (!primera || !ultima) throw new Error('La columna de la tabla B está vacía')
  if (natural < primera.natural) return { tipo: 'menor', limite: primera.normalizadas[0] ?? 0 }
  if (natural > ultima.natural) return { tipo: 'mayor', limite: ultima.normalizadas[0] ?? 0 }
  return null
}

/** Busca la puntuación normalizada de un total en la tabla B del grupo. */
export function normalizar(
  grupo: GrupoNormativo,
  columna: Columna,
  natural: number,
  elecciones: Elecciones,
): Normalizacion {
  const filas = grupo.tablaB[columna]
  const erratas = erratasB(grupo.id, columna)
  const corregidas = corregirB(filas, erratas)
  const fuera = fueraDe(corregidas, natural)
  const errata = erratas.find((candidata) => tocaNatural(candidata, natural))?.errata

  const impresas = filas.flatMap(([n, normalizada]) =>
    n === natural && normalizada !== null ? [normalizada] : [],
  )
  const propuestas = errata
    ? corregidas.filter((fila) => fila.natural === natural).flatMap((fila) => fila.normalizadas)
    : []

  const cerrar = (valor: number, decision: DecisionTomada | null, sinEfecto: Errata | null) => ({
    estado: 'normalizada' as const,
    normalizada: { tipo: 'exacta' as const, valor },
    decision,
    sinEfecto,
  })

  const [valor] = impresas
  if (!errata) {
    if (valor !== undefined && impresas.length === 1) return cerrar(valor, null, null)
    if (fuera) return { estado: 'normalizada', normalizada: fuera, decision: null, sinEfecto: null }
  } else if (
    valor !== undefined &&
    propuestas.length > 0 &&
    [...impresas, ...propuestas].every((candidata) => candidata === valor)
  ) {
    return cerrar(valor, null, errata)
  }

  const oFuera = (valores: number[]): Eleccion[] =>
    valores.length === 0 && fuera ? ['fuera-de-tabla'] : valores
  const todas = corregidas.flatMap((fila) => fila.normalizadas)
  const decision = resolver(
    {
      id: `normalizada:${grupo.id}:${columna}:${natural}`,
      clase: 'normalizada',
      puntuaciones: [columna],
      valor: natural,
      tabla: citarTabla(tablaB(grupo.id, columna), grupo),
      impreso: errata?.impreso ?? `no trae el natural ${natural}`,
      propuesto: errata?.propuesto ?? null,
      motivo: errata?.motivo ?? 'La tabla impresa no trae ese natural',
      opciones: reunirOpciones(oFuera(impresas), errata ? oFuera(propuestas) : []),
      admite: { min: Math.min(...todas), max: Math.max(...todas) },
    },
    elecciones,
  )
  if (!estaTomada(decision)) return { estado: 'pendiente', decision }
  if (typeof decision.eleccion === 'number') return cerrar(decision.eleccion, decision, null)
  if (decision.eleccion === 'fuera-de-tabla' && fuera) {
    return { estado: 'normalizada', normalizada: fuera, decision, sinEfecto: null }
  }
  return { estado: 'sin-valor', decision }
}
