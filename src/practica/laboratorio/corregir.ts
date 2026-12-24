import type { IdRegla } from '../../contenido/reglas'
import {
  clasificarTotal,
  describirGrupo,
  DATOS,
  escribirRango,
  filaDeTablaA,
  NOMBRE_COLUMNA,
  tablaA,
  tablaB,
  VARIABLES,
  type Area,
  type Columna,
  type GrupoNormativo,
  type IdGrupo,
  type Nivel,
  type Variable,
} from '../../motor'
import { contar, enumerar, escribirNumero, esLaMismaCifra } from '../../ui/textos'
import { explicarRedondeo } from '../cierre'
import { codigoDe, valoresDeResumen } from '../codigos'
import type { PorContar, Protocolo } from './clave'

/** Los pasos de la calificación, en el orden en que un error arrastra a los siguientes. */
export const PASOS_DE_CALIFICAR = ['conteo', 'codigo', 'suma', 'tabla', 'clasificacion'] as const
export type PasoDeCalificar = (typeof PASOS_DE_CALIFICAR)[number]

export const NOMBRE_DE_PASO: Record<PasoDeCalificar, string> = {
  conteo: 'Conteo',
  codigo: 'Código',
  suma: 'Suma',
  tabla: 'Tabla',
  clasificacion: 'Clasificación',
}

/** Un área suelta o la batería entera. */
export type Alcance = Area | 'TODO'

/** Lo que va escribiendo quien califica. Lo que falta quedó en blanco. */
export interface Respuestas {
  /** El primer grupo normativo que eligió. */
  grupo?: IdGrupo
  naturales: Readonly<Partial<Record<Variable, number>>>
  codigos: Readonly<Partial<Record<Variable, number>>>
  sumas: Readonly<Partial<Record<Columna, number>>>
  normalizadas: Readonly<Partial<Record<Columna, number>>>
  niveles: Readonly<Partial<Record<Columna, Nivel>>>
}

export const SIN_RESPONDER: Respuestas = {
  naturales: {},
  codigos: {},
  sumas: {},
  normalizadas: {},
  niveles: {},
}

export interface Hallazgo {
  donde: string
  tuyo: string
  correcto: string
  porque: string
  /** Qué cambia más adelante por este error. */
  arrastra?: string
  /** Solo en el conteo: los demás pasos no son de una subprueba. */
  regla?: IdRegla
}

export interface Recorrido {
  suma: number | null
  normalizada: number | null
  nivel: Nivel | null
}

export interface Correccion {
  pasos: Readonly<Record<PasoDeCalificar, { bien: number; hallazgos: readonly Hallazgo[] }>>
  /** A dónde se llegó en cada columna y a dónde había que llegar. */
  columnas: readonly { columna: Columna; tuyo: Recorrido; correcto: Recorrido }[]
  reglas: Partial<Record<IdRegla, { bien: number; mal: number }>>
}

const AREAS: readonly Area[] = ['OM', 'PFA', 'DL']

export const columnasDe = (alcance: Alcance): readonly Columna[] =>
  alcance === 'TODO' ? [...AREAS, 'TOTAL'] : [alcance]

/** Lo que entra en la suma de un alcance, hoja por hoja. */
export function hojasDe({ hojas }: Protocolo, alcance: Alcance) {
  return hojas.flatMap((hoja) => {
    const porContar = hoja.porContar.filter(({ area }) => alcance === 'TODO' || area === alcance)
    return porContar.length > 0 ? [{ ...hoja, porContar }] : []
  })
}

const sumar = (valores: readonly number[]) => valores.reduce((suma, uno) => suma + uno, 0)

const enBlanco = (valor: number | undefined) =>
  valor === undefined ? 'En blanco' : escribirNumero(valor)

/** Lo impreso junto a una suma en la tabla B. Vacío si la suma no está en la tabla. */
export const leerTablaB = (grupo: GrupoNormativo, columna: Columna, suma: number): number[] =>
  grupo.tablaB[columna].flatMap(([natural, normalizada]) =>
    natural === suma && normalizada !== null ? [normalizada] : [],
  )

export const nivelDe = (normalizada: number): Nivel =>
  clasificarTotal({ tipo: 'exacta', valor: normalizada })[0]!

const codigosDe = (grupo: GrupoNormativo, variable: Variable, natural: number) =>
  valoresDeResumen(natural).map((valor) => codigoDe(grupo, variable, valor))

/** Va apuntando lo que sale bien y mal en cada paso. */
class Cuaderno {
  readonly pasos = Object.fromEntries(
    PASOS_DE_CALIFICAR.map((paso) => [paso, { bien: 0, hallazgos: [] as Hallazgo[] }]),
  ) as unknown as Record<PasoDeCalificar, { bien: number; hallazgos: Hallazgo[] }>

  readonly reglas: Partial<Record<IdRegla, { bien: number; mal: number }>> = {}

  bien(paso: PasoDeCalificar, regla?: IdRegla) {
    this.pasos[paso].bien += 1
    this.contarRegla(regla, 'bien')
  }

  mal(paso: PasoDeCalificar, hallazgo: Hallazgo) {
    this.pasos[paso].hallazgos.push(hallazgo)
    this.contarRegla(hallazgo.regla, 'mal')
  }

  private contarRegla(regla: IdRegla | undefined, como: 'bien' | 'mal') {
    if (!regla) return
    const suya = (this.reglas[regla] ??= { bien: 0, mal: 0 })
    suya[como] += 1
  }
}

const estaBienContado = ({ cuenta: { valor, tambien = [] } }: PorContar, suyo: number) =>
  valoresDeResumen(valor).includes(suyo) ||
  [valor, ...tambien].some((uno) => esLaMismaCifra(suyo, uno))

function corregirConteo(
  cuaderno: Cuaderno,
  grupo: GrupoNormativo,
  una: PorContar,
  suyo: number | undefined,
) {
  const { variable, via, cuenta } = una
  const { valor, regla, porque, trampas = [] } = cuenta
  if (suyo !== undefined && estaBienContado(una, suyo)) return cuaderno.bien('conteo', regla)
  const trampa = trampas.find(
    (otra) => suyo !== undefined && !esLaMismaCifra(otra.valor, valor) && esLaMismaCifra(suyo, otra.valor),
  )
  const naturales = valoresDeResumen(valor)
  const seRedondea = !naturales.includes(valor)
  const arrastra = () => {
    if (suyo === undefined) return undefined
    if (via === 'directa') {
      const [diferencia] = naturales.map((uno) => suyo - uno).sort((a, b) => Math.abs(a) - Math.abs(b))
      return `Se suma tal cual: el área queda con ${contar(Math.abs(diferencia!), 'punto', 'puntos')} ${diferencia! > 0 ? 'de más' : 'de menos'}.`
    }
    const [suCodigo] = codigosDe(grupo, variable, suyo)
    const buenos = codigosDe(grupo, variable, valor)
    if (suCodigo === null || suCodigo === undefined) return 'Ese número no tiene código en la tabla A.'
    return buenos.includes(suCodigo)
      ? `Cae en la misma celda, así que el código no cambia: ${suCodigo}.`
      : `Cambia el código: ${suCodigo} en vez de ${buenos.join(' o ')}.`
  }
  const consecuencia = arrastra()
  cuaderno.mal('conteo', {
    donde: VARIABLES[variable].rotulo,
    tuyo: enBlanco(suyo),
    correcto: seRedondea
      ? `${escribirNumero(valor)}, que pasa como ${naturales.join(' o ')}`
      : escribirNumero(valor),
    porque: trampa?.porque ?? (seRedondea ? `${porque} ${explicarRedondeo(valor)}` : porque),
    regla: trampa?.regla ?? regla,
    ...(consecuencia && { arrastra: consecuencia }),
  })
}

function corregirCodigo(
  cuaderno: Cuaderno,
  grupo: GrupoNormativo,
  { variable, cuenta }: PorContar,
  { naturales, codigos }: Respuestas,
) {
  const suyo = codigos[variable]
  const base = naturales[variable] ?? cuenta.valor
  const deSuNumero = codigosDe(grupo, variable, base).filter((uno) => uno !== null)
  const deLaClave = codigosDe(grupo, variable, cuenta.valor).filter((uno) => uno !== null)
  if (suyo !== undefined && [...deSuNumero, ...deLaClave].includes(suyo as never)) {
    return cuaderno.bien('codigo')
  }
  // Un conteo que no cabe en la tabla ya se corrigió en su paso.
  if (deSuNumero.length === 0) return
  const fila = filaDeTablaA(grupo, variable)!
  const celda = (codigo: number | null | undefined) =>
    fila.find((una) => una.codigo === codigo)?.rango ?? null
  const [bueno] = deSuNumero
  const [rango, suya] = [celda(bueno), celda(suyo)]
  cuaderno.mal('codigo', {
    donde: VARIABLES[variable].rotulo,
    tuyo: suyo === undefined ? 'En blanco' : `Código ${suyo}`,
    correcto: `Código ${deSuNumero.join(' o ')}`,
    porque: !rango
      ? 'Una lista que no se logra en cinco ensayos vale 0, y su código también es 0.'
      : [
          `En la tabla ${tablaA(grupo.id)}, ${escribirNumero(valoresDeResumen(base)[0]!)} está en la celda «${escribirRango(rango)}».`,
          suya && `Elegiste la de «${escribirRango(suya)}».`,
        ]
          .filter(Boolean)
          .join(' '),
  })
}

/** Reconoce la suma equivocada: a qué se parece lo que falta o sobra. */
function explicarSuma(
  suya: number | undefined,
  buena: number,
  sumandos: readonly { rotulo: string; aporta: number; natural: number; via: PorContar['via'] }[],
): string {
  const directas = sumandos.filter(({ via }) => via === 'directa')
  const deCodigos = sumar(sumandos.filter(({ via }) => via === 'codigo').map(({ aporta }) => aporta))
  const cuantos = sumandos.length - directas.length
  const sueltas = directas.map(({ rotulo, aporta }) => `${aporta} de «${rotulo}»`)
  const detalle =
    `Los ${cuantos} códigos suman ${deCodigos}.` +
    (sueltas.length > 0 ? ` Con ${enumerar(sueltas)}, son ${buena}.` : '')
  if (suya === undefined) return detalle
  if (directas.length > 0 && suya === deCodigos) {
    return `Sumaste solo los códigos. Las que no pasan por la tabla A también entran. ${detalle}`
  }
  if (suya === sumar(sumandos.map(({ natural }) => natural))) {
    return `Sumaste las puntuaciones naturales. Primero se cambian por su código. ${detalle}`
  }
  const olvidada = directas.find(({ aporta }) => aporta === buena - suya && aporta > 5)
  if (olvidada) return `Te falta «${olvidada.rotulo}», que son ${olvidada.aporta} puntos. ${detalle}`
  const repetida = directas.find(({ aporta }) => aporta === suya - buena && aporta > 5)
  if (repetida) return `Sumaste dos veces «${repetida.rotulo}». ${detalle}`
  return detalle
}

function corregirSuma(
  cuaderno: Cuaderno,
  donde: string,
  suya: number | undefined,
  { propia, correcta, explicar }: {
    /** La que sale de sus propios números. `null` si dejó alguno en blanco. */
    propia: number | null
    correcta: number
    explicar: (buena: number) => string
  },
) {
  if (suya !== undefined && (suya === propia || suya === correcta)) return cuaderno.bien('suma')
  const buena = propia ?? correcta
  cuaderno.mal('suma', {
    donde,
    tuyo: enBlanco(suya),
    correcto: propia !== null && propia !== correcta ? `${propia}, con tus números` : `${buena}`,
    porque: explicar(buena),
  })
}

function explicarNormalizada(
  grupo: GrupoNormativo,
  columna: Columna,
  suma: number,
  { normalizadas }: Respuestas,
): string {
  const suya = normalizadas[columna]
  const tabla = `tabla ${tablaB(grupo.id, columna)}`
  const [buena] = leerTablaB(grupo, columna, suma)
  const lectura = `En la ${tabla}, columna ${NOMBRE_COLUMNA[columna]}, la fila ${suma} dice ${buena}.`
  if (suya === undefined) return lectura
  const deAreas = AREAS.flatMap((area) => normalizadas[area] ?? [])
  if (columna === 'TOTAL' && deAreas.length === 3 && Math.abs(sumar(deAreas) / 3 - suya) < 1) {
    return `Promediaste las tres áreas. El total se busca con la suma de sus naturales. ${lectura}`
  }
  const otra = [...AREAS, 'TOTAL' as const].find(
    (una) => una !== columna && leerTablaB(grupo, una, suma).includes(suya),
  )
  if (otra) return `Leíste la columna ${NOMBRE_COLUMNA[otra]}. ${lectura}`
  const [vecina] = grupo.tablaB[columna]
    .filter(([, normalizada]) => normalizada === suya)
    .sort(([una], [dos]) => Math.abs(una - suma) - Math.abs(dos - suma))
  return vecina ? `${suya} es el de la fila ${vecina[0]}. ${lectura}` : lectura
}

/** El escalón impreso de un nivel: «116 o más», «85 a 115», «69 o menos». */
export function escribirEscalon(nivel: Nivel): string {
  const { min, max } = DATOS.clasificacion_totales.find((uno) => uno.nivel === nivel)!
  if (min === null) return `${max} o menos`
  return max === null ? `${min} o más` : `${min} a ${max}`
}

/**
 * Compara una calificación con la del motor, paso a paso. Cada paso se juzga con los números de
 * quien califica: un conteo equivocado se cobra una vez, aunque arrastre el código y la suma.
 */
export function corregirProtocolo(
  protocolo: Protocolo,
  alcance: Alcance,
  respuestas: Respuestas,
): Correccion {
  const { grupo, persona } = protocolo
  const cuaderno = new Cuaderno()
  const { naturales, codigos, sumas, normalizadas, niveles } = respuestas

  const elegido = DATOS.grupos.find(({ id }) => id === respuestas.grupo)
  if (elegido === grupo) cuaderno.bien('tabla')
  else {
    cuaderno.mal('tabla', {
      donde: 'Qué tablas usar',
      tuyo: elegido ? describirGrupo(elegido) : 'Sin elegir',
      correcto: describirGrupo(grupo),
      porque:
        persona.escolaridad === null
          ? `Con ${persona.edad} años el grupo sale solo de la edad.`
          : `Con ${persona.edad} años y ${persona.escolaridad} de escolaridad, cumple las dos condiciones de ese grupo.`,
    })
  }

  const porContar = hojasDe(protocolo, alcance).flatMap((hoja) => hoja.porContar)
  for (const una of porContar) corregirConteo(cuaderno, grupo, una, naturales[una.variable])
  for (const una of porContar) {
    if (una.via === 'codigo') corregirCodigo(cuaderno, grupo, una, respuestas)
  }

  /** La natural correcta. De un 0.5 exacto vale la que se haya elegido. */
  const buenaDe = ({ variable, cuenta }: PorContar) => {
    const valores = valoresDeResumen(cuenta.valor)
    return valores.find((uno) => uno === naturales[variable]) ?? valores[0]!
  }
  const correctas: Partial<Record<Columna, number>> = {}
  for (const columna of columnasDe(alcance)) {
    if (columna === 'TOTAL') continue
    const suyas = porContar.filter(({ area }) => area === columna)
    const aportan = suyas.map((una) => {
      const buena = buenaDe(una)
      return una.via === 'directa' ? buena : codigoDe(grupo, una.variable, buena)!
    })
    const correcta = (correctas[columna] = sumar(aportan))
    const deSuMano = suyas.map(({ variable, via }) =>
      via === 'directa' ? naturales[variable] : codigos[variable],
    )
    const completas = deSuMano.every((uno) => uno !== undefined)
    corregirSuma(cuaderno, NOMBRE_COLUMNA[columna], sumas[columna], {
      propia: completas ? sumar(deSuMano) : null,
      correcta,
      explicar: (buena) =>
        explicarSuma(
          sumas[columna],
          buena,
          suyas.map((una, i) => ({
            rotulo: VARIABLES[una.variable].rotulo,
            via: una.via,
            aporta: completas ? deSuMano[i]! : aportan[i]!,
            natural: naturales[una.variable] ?? buenaDe(una),
          })),
        ),
    })
  }
  if (alcance === 'TODO') {
    const correcta = (correctas.TOTAL = sumar(AREAS.map((area) => correctas[area]!)))
    const deSuMano = AREAS.map((area) => sumas[area])
    const completas = deSuMano.every((uno) => uno !== undefined)
    const deNormalizadas = sumar(AREAS.map((area) => normalizadas[area] ?? 0))
    corregirSuma(cuaderno, NOMBRE_COLUMNA.TOTAL, sumas.TOTAL, {
      propia: completas ? sumar(deSuMano) : null,
      correcta,
      explicar(buena) {
        const partes = completas ? deSuMano : AREAS.map((area) => correctas[area]!)
        const cuenta = `${partes.join(' + ')} = ${buena}.`
        return sumas.TOTAL === deNormalizadas
          ? `Sumaste las normalizadas. El total suma las naturales de las tres áreas: ${cuenta}`
          : `Es la suma de las tres áreas: ${cuenta}`
      },
    })
  }

  const columnas = columnasDe(alcance).map((columna) => {
    const correcta = correctas[columna]!
    const buena = leerTablaB(grupo, columna, correcta)[0]!
    const suma = sumas[columna] ?? correcta
    const deSuSuma = leerTablaB(grupo, columna, suma)
    const suya = normalizadas[columna]
    if (suya !== undefined && (deSuSuma.includes(suya) || (suma === correcta && suya === buena))) {
      cuaderno.bien('tabla')
    } else if (deSuSuma.length > 0) {
      cuaderno.mal('tabla', {
        donde: NOMBRE_COLUMNA[columna],
        tuyo: enBlanco(suya),
        correcto: `${deSuSuma[0]}`,
        porque: explicarNormalizada(grupo, columna, suma, respuestas),
      })
    }

    const base = suya ?? buena
    const nivel = nivelDe(base)
    const elegida = niveles[columna]
    if (elegida === nivel) cuaderno.bien('clasificacion')
    else {
      cuaderno.mal('clasificacion', {
        donde: NOMBRE_COLUMNA[columna],
        tuyo: elegida ?? 'En blanco',
        correcto: nivel,
        porque: [
          `${base} está en el tramo de ${escribirEscalon(nivel)}.`,
          elegida && `«${elegida}» es ${escribirEscalon(elegida)}.`,
        ]
          .filter(Boolean)
          .join(' '),
      })
    }
    return {
      columna,
      tuyo: {
        suma: sumas[columna] ?? null,
        normalizada: suya ?? null,
        nivel: elegida ?? null,
      },
      correcto: { suma: correcta, normalizada: buena, nivel: nivelDe(buena) },
    }
  })

  return { pasos: cuaderno.pasos, columnas, reglas: cuaderno.reglas }
}
