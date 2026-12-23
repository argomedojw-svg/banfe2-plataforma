import type { IdSubprueba } from '../contenido/tipos'
import {
  calificarCartas,
  calificarJuego,
  calificarLaberintos,
  calificarLista,
  calificarMetamemoria,
  calificarRecuerdo,
  calificarRefranes,
  calificarSemanticas,
  calificarSenalamiento,
  calificarSerie,
  calificarStroop,
  calificarVisoespacial,
  contarCartas,
  contarFluidez,
  contarJugadas,
  ENSAYOS_DE_METAMEMORIA,
  ENSAYOS_POR_LISTA,
  FIGURAS_MINIMAS,
  jugar,
  LISTAS,
  MAXIMO_STROOP,
  type CalificacionSemantica,
  type ClaseDeVerbo,
  type DiscosDeHanoi,
  type EnsayoDeCartas,
  type FormaStroop,
  type MarcaStroop,
  type Natural,
  type NivelVisoespacial,
  type NumeroDeLista,
  type Serie,
  type Variable,
} from '../motor'
import { enumerar } from '../ui/textos'
import { claveDe, ensayosDe } from './ensayos'
import type { Corte, Hojas, LineaAnotada } from './hojas'

/** Lo que da una hoja para una puntuación: su valor o, mientras no se pueda saber, qué falta. */
export type Calculada = { natural: Natural } | { falta: string }

/** Todas las puntuaciones de una subprueba, también las que aún no salen. */
export type Cuenta = Partial<Record<Variable, Calculada>>

const vale = (natural: Natural): Calculada => ({ natural })
const falta = (texto: string): Calculada => ({ falta: texto })

/**
 * Dos decimales bastan para leer un promedio. Pero si al cortarlo pareciera un 0.5 exacto, que
 * obliga a decidir, se conserva entero.
 */
export function limpiar(valor: number): number {
  const fino = Math.round(valor * 1e6) / 1e6
  const corto = Math.round(fino * 100) / 100
  return corto % 1 === 0.5 && corto !== fino ? fino : corto
}

const tiempoDe = (segundos: number | null | undefined) =>
  segundos == null ? falta('Falta el tiempo') : vale(segundos)

/** «el laberinto 3», «los laberintos 3 y 4» */
const nombrar = (articulos: [string, string], numeros: readonly number[]) =>
  `${articulos[numeros.length === 1 ? 0 : 1]} ${enumerar(numeros.map(String))}`

const SIN_RESPUESTAS = 'No hay nada anotado. Si no respondió nada, escribe 0'
const POR_DECIDIR = 'Se cortó: falta decidir si cuenta lo logrado'

/** Una tarea sin terminar cuenta con lo que logró o se queda sin dato: el manual no lo indica. */
function segunElCorte(corte: Corte, siCuenta: () => Calculada): Calculada {
  if (corte === 'por-decidir') return falta(POR_DECIDIR)
  return corte === 'sin-dato' ? vale('no-aplicada') : siCuenta()
}

/** El tiempo que duró se sabe aunque falte decidir lo demás. */
const tiempoSegunElCorte = (corte: Corte, segundos: number | null) =>
  corte === 'sin-dato' ? vale('no-aplicada') : tiempoDe(segundos)

function laberintos({ filas }: Hojas['laberintos']): Cuenta {
  const numeros = [1, 2, 3, 4, 5] as const
  const anotadas = numeros.map((numero) => {
    const { segundos = null, suspendido = false, ...errores } = filas[numero] ?? {
      toca: 0,
      atraviesa: 0,
      sinSalida: 0,
    }
    return { numero, ...errores, suspendido, segundos: suspendido ? null : segundos }
  })
  const abiertos = anotadas.filter(({ segundos, suspendido }) => segundos === null && !suspendido)
  const clave = calificarLaberintos(anotadas)
  const motivo =
    abiertos.length > 0
      ? `Falta el tiempo en ${nombrar(['el laberinto', 'los laberintos'], abiertos.map(({ numero }) => numero))}`
      : clave === null
        ? 'No resolvió ninguno: el manual no indica qué puntuación corresponde'
        : null
  const segun = (valor: (una: NonNullable<typeof clave>) => number) =>
    motivo === null && clave ? vale(valor(clave)) : falta(motivo ?? '')
  return {
    laberintos_atravesar: segun(({ atravesar }) => atravesar),
    laberintos_sin_salida: segun(({ sinSalida }) => sinSalida),
    laberintos_tiempo: segun(({ tiempo }) => limpiar(tiempo)),
  }
}

function senalamiento({ senaladas, tiempo }: Hojas['senalamiento']): Cuenta {
  const { aciertos, perseveraciones } = calificarSenalamiento(senaladas)
  const contada = (valor: number) => (senaladas.length > 0 ? vale(valor) : falta(SIN_RESPUESTAS))
  return {
    senalamiento_tiempo: tiempoDe(tiempo),
    senalamiento_perseveraciones: contada(perseveraciones),
    senalamiento_aciertos: contada(aciertos),
  }
}

function ordenamiento(hoja: Hojas['ordenamiento']): Cuenta {
  const lista = (numero: NumeroDeLista) => {
    const ensayos = ensayosDe(hoja, numero)
    const { ensayo } = calificarLista(LISTAS[numero], ensayos)
    // El 0 dice que no la logró en cinco: antes del quinto todavía no se sabe.
    if (ensayo > 0 || ensayos.length >= ENSAYOS_POR_LISTA) return vale(ensayo)
    return falta(
      ensayos.length === 0
        ? 'Faltan los ensayos'
        : `Todavía no la logra: falta el ensayo ${ensayos.length + 1}`,
    )
  }
  return { ordenamiento_1: lista(1), ordenamiento_2: lista(2), ordenamiento_3: lista(3) }
}

function serie(cual: Serie, dichas: readonly (number | null)[] | undefined): Calculada {
  const numeros = (dichas ?? []).filter((numero) => numero !== null)
  return numeros.length > 0 ? vale(calificarSerie(cual, numeros).aciertos) : falta(SIN_RESPUESTAS)
}

function cartas(hoja: Hojas['cartas']): Cuenta {
  const { anotadas, tiempo, clases } = hoja
  const { ensayos, sinCriterio } = ensayosDeCartas(hoja)
  const { aciertos, perseveraciones, diferidas, mantenimiento, porDecidir } = contarCartas(
    ensayos,
    clases,
  )
  const motivo =
    anotadas.length === 0
      ? 'Faltan las cartas'
      : sinCriterio
        ? 'Completó las seis categorías: falta decir qué criterio siguió'
        : null
  const contada = (valor: number, pendientes: readonly number[] = []) =>
    motivo
      ? falta(motivo)
      : pendientes.length > 0
        ? falta(`Falta elegir la clase de error en ${nombrar(['la carta', 'las cartas'], pendientes)}`)
        : vale(valor)
  return {
    cartas_aciertos: contada(aciertos),
    cartas_perseveraciones: contada(perseveraciones, porDecidir),
    cartas_perseveraciones_diferidas: contada(diferidas, porDecidir),
    cartas_mantenimiento: contada(mantenimiento, porDecidir),
    cartas_tiempo: tiempoDe(tiempo),
  }
}

/** Cada carta leída con el motor, y si alguna quedó sin criterio tras completar las seis series. */
export function ensayosDeCartas({
  anotadas,
  trasLaSexta,
}: Pick<Hojas['cartas'], 'anotadas' | 'trasLaSexta'>): {
  ensayos: EnsayoDeCartas[]
  sinCriterio: boolean
} {
  const ensayos = calificarCartas(anotadas, trasLaSexta)
  return { ensayos, sinCriterio: ensayos.some(({ criterio }) => criterio === null) }
}

/** Los grupos como los lee el motor: sin lo tachado y con «ninguno» como lo que es, sin tipo. */
export function calificarGrupos({ grupos }: Hojas['semanticas']): CalificacionSemantica {
  return calificarSemanticas(
    grupos.map(({ animales, tachados, tipo, repite }) => ({
      animales: animales.filter((animal) => !tachados.includes(animal)),
      tipo: tipo === 'ninguno' ? null : tipo,
      repite,
    })),
  )
}

function semanticas(hoja: Hojas['semanticas']): Cuenta {
  const { categorias, porTipo, total, promedio, puntuacion } = calificarGrupos(hoja)
  // Uno que repite otro es del mismo tipo que él, y uno de una sola figura no necesita tipo.
  const sinTipo = categorias
    .filter(({ animales }) => animales.length >= FIGURAS_MINIMAS)
    .map(({ grupos }) => grupos[0]!)
    .filter((lugar) => hoja.grupos[lugar]!.tipo === null)
    .map((lugar) => lugar + 1)
  const contada = (valor: number) =>
    hoja.grupos.length === 0
      ? falta('No hay ningún grupo. Si no formó ninguno, escribe 0')
      : sinTipo.length > 0
        ? falta(`Falta el tipo en ${nombrar(['el grupo', 'los grupos'], sinTipo)}`)
        : vale(valor)
  return {
    semantica_abstractas: contada(porTipo.abstracta.cuantas),
    semantica_total_categorias: contada(total),
    semantica_promedio_animales: contada(limpiar(promedio)),
    semantica_puntuacion_total: contada(puntuacion),
  }
}

/** Las marcas de la hoja, con lo que no llegó a leer como omitido: ni acierto ni error. */
export function marcasDeStroop({
  marcas,
  leidas,
}: Pick<Hojas['stroop-a'], 'marcas' | 'leidas'>): Record<number, MarcaStroop> {
  const sinLeer = Array.from({ length: MAXIMO_STROOP - (leidas ?? 0) }, (_, i) => [
    (leidas ?? 0) + i,
    'omitida' as const,
  ])
  return { ...marcas, ...(Object.fromEntries(sinLeer) as Record<number, MarcaStroop>) }
}

function stroop<F extends FormaStroop>(forma: F, hoja: Hojas['stroop-a']): Cuenta {
  const { aciertos, erroresStroop } = calificarStroop(forma, marcasDeStroop(hoja))
  const contada = (valor: number) =>
    hoja.leidas === null ? falta('Falta decir hasta qué palabra leyó') : vale(valor)
  return {
    [`stroop${forma}_aciertos`]: contada(aciertos),
    [`stroop${forma}_tiempo`]: tiempoDe(hoja.tiempo),
    [`stroop${forma}_errores_stroop`]: contada(erroresStroop),
  }
}

const sinTildes = new Intl.Collator('es', { sensitivity: 'base' })

/** Si dos palabras son la misma, sin mirar mayúsculas ni tildes. */
export const esLaMisma = (una: string, otra: string) => sinTildes.compare(una, otra) === 0

/**
 * Lo que se puede decir de una palabra sin entenderla: si ya salió, tal cual, y si termina como un
 * infinitivo. Lo demás lo decide quien califica: aquí no hay ningún diccionario.
 */
function proponerVerbo(lineas: readonly LineaAnotada[], i: number): ClaseDeVerbo | null {
  const { palabra } = lineas[i]!
  if (lineas.slice(0, i).some((otra) => esLaMisma(otra.palabra, palabra))) return 'perseveración'
  return /^\p{L}*[aeií]r(se)?$/iu.test(palabra) ? 'acierto' : null
}

/** La clase de cada palabra: la que eligió quien califica o la propuesta. `null`: por decidir. */
export const clasesDeVerbos = ({ lineas }: Hojas['fluidez']): (ClaseDeVerbo | null)[] =>
  lineas.map(({ clase }, i) => clase ?? proponerVerbo(lineas, i))

function fluidez(hoja: Hojas['fluidez']): Cuenta {
  const clases = clasesDeVerbos(hoja)
  const { aciertos, perseveraciones } = contarFluidez(clases)
  const pendientes = clases.filter((clase) => clase === null).length
  const contada = (valor: number) =>
    clases.length === 0
      ? falta(SIN_RESPUESTAS)
      : pendientes > 0
        ? falta(`Falta decidir qué ${pendientes === 1 ? 'es 1 palabra' : `son ${pendientes} palabras`}`)
        : vale(valor)
  return {
    fluidez_perseveraciones: contada(perseveraciones),
    fluidez_aciertos: contada(aciertos),
  }
}

export interface CasillaDeJuego {
  bloque: Hojas['juego']['casillas'][number]['bloque']
  posicion: number
  castigo: boolean
  /** Lo que dice la secuencia, si el castigo se corrigió a mano y no coincide. */
  segunLaSecuencia: boolean | null
}

/** Cada carta con su castigo: el de la secuencia, salvo que se haya corregido a mano. */
export function casillasDeJuego({ casillas, ultimaDelCuatro }: Hojas['juego']): CasillaDeJuego[] {
  const jugadas = jugar(casillas.map(({ bloque }) => bloque), { ultimaDelCuatro })
  return jugadas.map(({ bloque, posicion, castigo }, i) => {
    const suyo = castigo > 0
    const { castigo: aMano } = casillas[i]!
    return {
      bloque,
      posicion,
      castigo: aMano ?? suyo,
      segunLaSecuencia: aMano === null || aMano === suyo ? null : suyo,
    }
  })
}

function juego(hoja: Hojas['juego']): Cuenta {
  const { cartas: elegidas, castigos } = contarJugadas(casillasDeJuego(hoja))
  const { puntuacionTotal, porcentajeDeRiesgo } = calificarJuego(elegidas, castigos)
  const contada = (valor: number) =>
    porcentajeDeRiesgo === null ? falta('Faltan las cartas que eligió') : vale(valor)
  return {
    juego_puntuacion_total: contada(puntuacionTotal),
    juego_riesgo_pct: contada(limpiar(porcentajeDeRiesgo ?? 0)),
  }
}

function refranes({ elegidas, corte, tiempo }: Hojas['refranes']): Cuenta {
  const sinResponder = elegidas.flatMap((letra, i) => (letra === null ? [i + 1] : []))
  return {
    refranes_aciertos: segunElCorte(corte, () =>
      corte === null && sinResponder.length > 0
        ? falta(`Falta la respuesta en ${nombrar(['el refrán', 'los refranes'], sinResponder)}`)
        : vale(calificarRefranes(elegidas)),
    ),
    refranes_tiempo: tiempoSegunElCorte(corte, tiempo),
  }
}

function hanoi({ tareas }: Hojas['hanoi']): Cuenta {
  const tarea = (discos: DiscosDeHanoi): Cuenta => {
    const { movimientos = 0, corte = null, tiempo = null } = tareas[discos] ?? {}
    return {
      [`hanoi${discos}_movimientos`]: segunElCorte(corte, () =>
        movimientos > 0 ? vale(movimientos) : falta('Faltan los movimientos'),
      ),
      [`hanoi${discos}_tiempo`]: tiempoSegunElCorte(corte, tiempo),
    }
  }
  return { ...tarea(3), ...tarea(4) }
}

function metamemoria({ predicciones, ensayos }: Hojas['metamemoria']): Cuenta {
  const claves = Array.from({ length: ENSAYOS_DE_METAMEMORIA }, (_, i) => claveDe(1, i + 1))
  const sinPredecir = claves.findIndex((clave) => predicciones[clave] === undefined)
  const sinRecordar = claves.findIndex((clave) => ensayos[clave] === undefined)
  const motivo =
    sinRecordar >= 0 && (sinPredecir < 0 || sinRecordar < sinPredecir)
      ? `Falta lo que recordó en el ensayo ${sinRecordar + 1}`
      : sinPredecir >= 0
        ? `Falta la predicción del ensayo ${sinPredecir + 1}`
        : null
  const recuerdos = calificarRecuerdo(claves.map((clave) => ensayos[clave] ?? []))
  const { positivos, negativos } = calificarMetamemoria(
    recuerdos.map(({ recordadas }, i) => ({
      prediccion: predicciones[claves[i]!] ?? 0,
      recordadas,
    })),
  )
  const contada = (valor: number) => (motivo ? falta(motivo) : vale(valor))
  return { metamemoria_pos: contada(positivos), metamemoria_neg: contada(negativos) }
}

const NIVELES: readonly NivelVisoespacial[] = [1, 2, 3, 4]

/** Lo que queda por aplicar. Se termina al fallar los dos ensayos de un nivel o al pasar el cuarto. */
export function queSigueEnVisoespacial(
  hoja: Hojas['visoespacial'],
): { nivel: NivelVisoespacial; ensayo: 1 | 2 } | null {
  const acierta = (nivel: NivelVisoespacial, ensayo: 1 | 2) => {
    const senaladas = hoja.ensayos[claveDe(nivel, ensayo)]
    return senaladas && calificarVisoespacial([{ nivel, senaladas }]).ensayos[0]!.correcto
  }
  for (const nivel of NIVELES) {
    const primero = acierta(nivel, 1)
    if (primero === undefined) return { nivel, ensayo: 1 }
    if (primero) continue
    const segundo = acierta(nivel, 2)
    if (segundo === undefined) return { nivel, ensayo: 2 }
    if (!segundo) return null
  }
  return null
}

function visoespacial(hoja: Hojas['visoespacial']): Cuenta {
  const sigue = queSigueEnVisoespacial(hoja)
  const { secuenciaMaxima, perseveraciones, erroresDeOrden } = calificarVisoespacial(
    NIVELES.flatMap((nivel) =>
      ([1, 2] as const).flatMap((ensayo) => {
        const senaladas = hoja.ensayos[claveDe(nivel, ensayo)]
        return senaladas ? [{ nivel, senaladas }] : []
      }),
    ),
  )
  const contada = (valor: number) =>
    sigue ? falta(`Falta el ensayo ${sigue.ensayo} del nivel ${sigue.nivel}`) : vale(valor)
  return {
    visoespacial_secuencia_maxima: contada(secuenciaMaxima),
    visoespacial_perseveraciones: contada(perseveraciones),
    visoespacial_errores_orden: contada(erroresDeOrden),
  }
}

const CUENTAS: { readonly [K in IdSubprueba]: (hoja: Hojas[K]) => Cuenta } = {
  laberintos,
  senalamiento,
  ordenamiento,
  resta: ({ anotadas, tiempos }) => ({
    resta40_aciertos: serie('resta40', anotadas.resta40),
    resta40_tiempo: tiempoDe(tiempos.resta40),
    resta100_aciertos: serie('resta100', anotadas.resta100),
    resta100_tiempo: tiempoDe(tiempos.resta100),
  }),
  suma: ({ anotadas, tiempos }) => ({
    suma_aciertos: serie('suma', anotadas.suma),
    suma_tiempo: tiempoDe(tiempos.suma),
  }),
  cartas,
  semanticas,
  'stroop-a': (hoja) => stroop('A', hoja),
  fluidez,
  juego,
  refranes,
  hanoi,
  metamemoria,
  visoespacial,
  'stroop-b': (hoja) => stroop('B', hoja),
}

/** De lo registrado a las puntuaciones naturales, con las reglas del motor. */
export function calcular<K extends IdSubprueba>(id: K, hoja: Hojas[K]): Cuenta {
  return CUENTAS[id](hoja)
}
