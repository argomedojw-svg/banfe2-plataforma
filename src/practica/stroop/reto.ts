import {
  COLUMNAS_STROOP,
  FILAS_STROOP,
  MAXIMO_STROOP,
  palabrasStroop,
  type FormaStroop,
} from '../../motor'
import type { IdRegla } from '../../contenido/reglas'
import { contar } from '../../ui/textos'
import { detenerse, type Acto, type Momento, type Reto } from '../reto'
import type { Cotejo } from '../tipos'
import {
  conOtroNombre,
  dichoEn,
  esParcial,
  indiceDe,
  LIMITE_DE_STROOP,
  lugarDe,
  marcaEn,
  marcasDe,
  tiemposDe,
  type CasoDeStroop,
} from './casos'
import {
  avisoDe,
  decidirEdadYLimite,
  decidirNombre,
  decidirSaltada,
  decidirSiInterrumpe,
  explicarError,
  LAMINA_SIN_LEER,
  tramosDe,
  type MesaDeStroop,
} from './guion'
import { reglaDe, seraStroop, totalesDeStroop, type HojaDeStroop } from './hoja'

const ANTES: Record<FormaStroop, string> = {
  A: 'Di la consigna de memoria, señalando las dos partes de la lámina. Con «Comience», pon en marcha el cronómetro. Las palomitas se escriben solas: pulsa cada palabra en la que falle.',
  B: 'Di la consigna de memoria y señala la primera columna: «leer». Con «Comience», pon en marcha el cronómetro. Después, avisa antes de cada columna y pulsa cada palabra en la que falle.',
}

const actoDeStroop = (caso: CasoDeStroop): Acto => ({
  tipo: 'acto',
  donde: `Lámina ${caso.forma === 'A' ? 4 : 5}`,
  antes: ANTES[caso.forma],
  empezar: 'Comience',
  termina: tiemposDe(caso).at(-1)!,
  reloj: {
    limite: LIMITE_DE_STROOP,
    casilla: 'tiempo',
    reglas: { limite: reglaDe(caso.forma, 'limite'), tiempo: reglaDe(caso.forma, 'tiempo') },
  },
})

function momentosDe(caso: CasoDeStroop): Momento[] {
  const { forma, desvios } = caso
  const enteras = tramosDe(caso).flatMap((tramo) => (tramo.tipo === 'columna' ? tramo.columna : []))
  const otroNombre = Object.keys(desvios).map(Number).find((i) => conOtroNombre(desvios[i] ?? null))
  return [
    ...decidirEdadYLimite(caso).map((una) => detenerse('Antes de empezar', una)),
    actoDeStroop(caso),
    ...(otroNombre === undefined
      ? []
      : [
          detenerse(
            `Columna ${lugarDe(otroNombre).columna}`,
            decidirNombre(forma, otroNombre, desvios[otroNombre]!),
          ),
        ]),
    ...enteras.flatMap((columna) =>
      dichoEn(caso, indiceDe(columna, 1)) === null
        ? decidirSaltada(caso, columna).map((una) => detenerse(`Columna ${columna}`, una))
        : [detenerse(`Columna ${columna}`, decidirSiInterrumpe(columna))],
    ),
  ]
}

/** La palabra que está diciendo en un segundo. `null` si aún no empieza o si ya terminó. */
function palabraEn(caso: CasoDeStroop, segundo: number): number | null {
  const tiempos = tiemposDe(caso)
  if (segundo >= tiempos.at(-1)!) return null
  const dichas = tiempos.slice(0, -1).flatMap((inicio, i) =>
    inicio <= segundo && dichoEn(caso, i) !== null ? [i] : [],
  )
  return dichas.at(-1) ?? null
}

/** Si el aviso de una columna llega cuando la persona ya la empezó. */
export const llegaTarde = ({ tramo }: MesaDeStroop, columna: number) =>
  tramo !== null && tramo[0] >= indiceDe(columna, 1)

/** La próxima columna de la que hay que avisar, si la persona ya va por la anterior. */
export function porAvisar(
  { avisos }: HojaDeStroop,
  { tramo }: MesaDeStroop,
): { columna: number; yaToca: boolean } | null {
  const columna = Math.max(0, ...Object.keys(avisos).map(Number)) + 1
  if (columna > COLUMNAS_STROOP) return null
  return { columna, yaToca: tramo !== null && lugarDe(tramo[0]).columna >= columna - 1 }
}

/** Pone o quita la X de una palabra. Sin X, vuelve a lo que haya oído: palomita o nada. */
export function alternarEquis(caso: CasoDeStroop, hoja: HojaDeStroop, indice: number): HojaDeStroop {
  const { [indice]: suya, ...otras } = hoja.marcas
  if (suya !== 'error') return { ...hoja, marcas: { ...otras, [indice]: 'error' } }
  return {
    ...hoja,
    marcas: dichoEn(caso, indice) === null ? { ...otras, [indice]: 'omitida' } : otras,
  }
}

const FILAS = Array.from({ length: FILAS_STROOP }, (_, i) => i + 1)
const COLUMNAS = Array.from({ length: COLUMNAS_STROOP }, (_, i) => i + 1)

/** Compara las marcas columna por columna: varias iguales seguidas son un solo fallo. */
function cotejarMarcas(cotejo: Cotejo, caso: CasoDeStroop, { marcas, leidas }: HojaDeStroop): void {
  const { forma } = caso
  const palabras = palabrasStroop(forma)
  const nombrar = (indice: number) =>
    `Columna ${lugarDe(indice).columna}, ${palabras[indice]!.palabra.toLocaleUpperCase('es')}`
  const reglaDeFallo = (indice: number): IdRegla =>
    reglaDe(
      forma,
      esParcial(dichoEn(caso, indice))
        ? 'parcial'
        : seraStroop(caso, indice)
          ? 'stroop'
          : 'no-stroop',
    )

  if (leidas < MAXIMO_STROOP) {
    cotejo.mal({
      regla: reglaDe(forma, 'registro'),
      donde: 'Registro',
      tuyo: leidas === 0 ? 'Sin marcar' : `Hasta la palabra ${leidas}`,
      correcto: 'Las 84 palabras',
      porque: 'Se marca cada palabra, hasta la última de la columna 14.',
    })
  }
  let deMas = 0
  for (const columna of COLUMNAS) {
    const suyas = FILAS.map((fila) => indiceDe(columna, fila)).filter((indice) => indice < leidas)
    const sinVer = suyas.filter((i) => marcaEn(caso, i) === 'error' && marcas[i] !== 'error')
    const vistas = suyas.filter((i) => marcaEn(caso, i) === 'error' && marcas[i] === 'error')
    vistas.forEach((indice) => cotejo.bien(reglaDeFallo(indice)))
    if (sinVer.length > 2) {
      cotejo.mal({
        regla: reglaDeFallo(sinVer[0]!),
        donde: `Columna ${columna}`,
        tuyo: contar(sinVer.length, 'palomita', 'palomitas'),
        correcto: `${sinVer.length} X`,
        porque: 'Le indicaste el color y siguió leyendo. Es un error por palabra.',
      })
    } else {
      sinVer.forEach((indice) =>
        cotejo.mal({
          regla: reglaDeFallo(indice),
          donde: nombrar(indice),
          tuyo: 'Palomita',
          correcto: 'X',
          porque: `Dijo «${dichoEn(caso, indice)}». ${explicarError(caso, indice)}`,
        }),
      )
    }
    for (const indice of suyas) {
      const dicho = dichoEn(caso, indice)
      // El manual no dice si vale otro nombre del mismo color: no se corrige ni un modo ni el otro.
      if (marcas[indice] !== 'error' || marcaEn(caso, indice) === 'error') continue
      if (conOtroNombre(dicho)) continue
      deMas += 1
      cotejo.mal({
        regla: reglaDe(forma, dicho === null ? 'aciertos' : 'registro'),
        donde: nombrar(indice),
        tuyo: 'X',
        correcto: dicho === null ? 'Sin marca' : 'Palomita',
        porque:
          dicho === null
            ? 'No la leyó: no es un acierto, pero tampoco dijo nada mal.'
            : `Dijo «${dicho}», lo mismo que trae el protocolo.`,
      })
    }
  }
  if (leidas === MAXIMO_STROOP && deMas === 0) cotejo.bien(reglaDe(forma, 'registro'))
}

/** «Columnas 4, 6 y 8» */
const nombrarColumnas = (columnas: readonly number[]) =>
  columnas.length === 1
    ? `Columna ${columnas[0]}`
    : `Columnas ${new Intl.ListFormat('es').format(columnas.map(String))}`

/** Los avisos de la forma B. El de la primera columna va con la consigna. */
function cotejarAvisos(cotejo: Cotejo, { avisos }: HojaDeStroop): void {
  const [, ...columnas] = COLUMNAS
  const regla = 'stroop-b.indicar'
  const sinAviso = columnas.filter((una) => !avisos[una])
  const tarde = columnas.filter((una) => avisos[una]?.dice === avisoDe(una) && avisos[una].tarde)
  const equivocadas = columnas.filter((una) => avisos[una] && avisos[una].dice !== avisoDe(una))
  const aTiempo = columnas.length - sinAviso.length - tarde.length - equivocadas.length
  for (let i = 0; i < aTiempo; i += 1) cotejo.bien(regla)
  if (sinAviso.length > 0) {
    cotejo.mal({
      regla,
      donde: nombrarColumnas(sinAviso),
      tuyo: 'Sin aviso',
      correcto: 'Señalar y decir «leer» o «color»',
      porque: 'La persona no sabe qué toca en cada columna: se lo dices tú.',
    })
  }
  if (tarde.length > 0) {
    cotejo.mal({
      regla,
      donde: nombrarColumnas(tarde),
      tuyo: 'Aviso tardío',
      correcto: 'Antes de que la empiece',
      porque: 'Ya la había empezado: esa primera respuesta depende de tu demora.',
    })
  }
  for (const una of equivocadas) {
    cotejo.mal({
      regla,
      donde: `Columna ${una}`,
      tuyo: `«${avisos[una]!.dice}»`,
      correcto: `«${avisoDe(una)}»`,
      porque: 'Se alternan: las impares se leen y en las pares se dice el color.',
    })
  }
}

export const RETO_DE_STROOP: Reto<CasoDeStroop, MesaDeStroop, HojaDeStroop> = {
  momentos: momentosDe,
  mesaEn(caso, indice, segundo) {
    if (momentosDe(caso)[indice]?.tipo !== 'acto') return null
    const palabra = segundo === null ? null : palabraEn(caso, segundo)
    if (palabra === null) return LAMINA_SIN_LEER
    return { tramo: [palabra, palabra], voz: dichoEn(caso, palabra), avisos: [] }
  },
  abrir: (hoja, { forma }) =>
    // «Leer», en la primera columna, va con la consigna.
    forma === 'B' ? { ...hoja, avisos: { 1: { dice: 'leer', tarde: false }, ...hoja.avisos } } : hoja,
  transcribir(hoja, caso, _, segundo) {
    const acabo = segundo >= tiemposDe(caso).at(-1)!
    const leidas = acabo ? MAXIMO_STROOP : (palabraEn(caso, segundo) ?? -1) + 1
    if (leidas <= hoja.leidas) return hoja
    // Lo que se saltó no lleva palomita: no hubo nada que marcar.
    const saltadas = Object.entries(marcasDe(caso, leidas)).filter(([, una]) => una === 'omitida')
    return { ...hoja, leidas, marcas: { ...Object.fromEntries(saltadas), ...hoja.marcas } }
  },
  totales: (caso, { marcas }) => totalesDeStroop(caso, marcas),
  cotejarHoja(cotejo, caso, hoja) {
    cotejarMarcas(cotejo, caso, hoja)
    if (caso.forma === 'B') cotejarAvisos(cotejo, hoja)
  },
  consignas: ({ forma }) => [
    { cuando: 'Para empezar', cita: forma === 'A' ? 'stroop-a.consigna' : 'stroop-b.consigna' },
  ],
}
