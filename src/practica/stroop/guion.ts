import {
  COLUMNAS_STROOP,
  esColumnaDeColor,
  FILAS_STROOP,
  MAXIMO_STROOP,
  palabrasStroop,
  respuestaStroop,
  type FormaStroop,
  type NombreDeColor,
} from '../../motor'
import { contar, enumerar } from '../../ui/textos'
import { contarTotales, pasarAlResumen, pasarASegundos } from '../cierre'
import { puntuacionesDe } from '../codigos'
import {
  abrirGuion,
  literal,
  no,
  NO_LO_INDICA,
  pedirCifra,
  preguntar,
  si,
  type Escena,
  type Guion,
} from '../guion'
import type { Decision, Dicho, Paso, Persona, Razon } from '../tipos'
import {
  conOtroNombre,
  dichoEn,
  duracionDe,
  esParcial,
  lugarDe,
  marcaEn,
  marcasDe,
  tiemposDe,
  type CasoDeStroop,
} from './casos'
import {
  HOJA_DE_STROOP,
  reglaDe,
  resumenDeStroop,
  totalesDeStroop,
  type Aviso,
  type HojaDeStroop,
} from './hoja'

/** La lámina, con lo que se está leyendo. */
export interface MesaDeStroop {
  /** Primera y última palabra del tramo, por su número. `null`: nadie lee. */
  tramo: readonly [desde: number, hasta: number] | null
  /** Lo que dice en ese momento, si es una sola palabra. */
  voz: string | null
  /** En la forma B, las columnas que señala el evaluador en este paso. */
  avisos: readonly number[]
}

export const LAMINA_SIN_LEER: MesaDeStroop = { tramo: null, voz: null, avisos: [] }

type GuionDeStroop = Guion<MesaDeStroop, HojaDeStroop>

const enMayusculas = (texto: string) => texto.toLocaleUpperCase('es')

const EN_TINTA: Record<NombreDeColor, string> = {
  rojo: 'roja',
  café: 'café',
  azul: 'azul',
  verde: 'verde',
  negro: 'negra',
  rosa: 'rosa',
}

const COLORES: ReadonlySet<string> = new Set(Object.keys(EN_TINTA))

export const avisoDe = (columna: number): Aviso =>
  esColumnaDeColor(columna - 1) ? 'color' : 'leer'

/** «ROJO, subrayada y en tinta azul», o en la B «pediste «color»: ROJO, en tinta azul». */
function describir(forma: FormaStroop, indice: number): string {
  const { palabra, tinta, pideColor } = palabrasStroop(forma)[indice]!
  const cual = enMayusculas(palabra)
  const tintada = `en tinta ${EN_TINTA[tinta]}`
  if (forma === 'A') return `${cual}, ${pideColor ? 'subrayada' : 'sin subrayar'} y ${tintada}`
  return `${cual}, ${tintada}, en una columna de «${pideColor ? 'color' : 'leer'}»`
}

/** Por qué una respuesta está mal. */
export function explicarError(caso: CasoDeStroop, indice: number): string {
  const { palabra, tinta, pideColor } = palabrasStroop(caso.forma)[indice]!
  const dicho = dichoEn(caso, indice)!
  const cual = enMayusculas(palabra)
  if (esParcial(dicho)) {
    const [primero, final] = dicho.split('-') as [string, string]
    // «café-rosa» llegó a decir la palabra entera; «ro-verde», solo a empezarla.
    const antes = COLORES.has(primero) ? `dijo «${primero}»` : `empezó a decir otra cosa`
    return `Terminó diciendo «${final}», pero antes ${antes}. Rectificar no borra el error.`
  }
  if (!pideColor) {
    return dicho === tinta
      ? `Había que leer ${cual}, y dijo el color de la tinta.`
      : `Había que leer ${cual}, y leyó «${dicho}».`
  }
  return dicho === palabra
    ? `Leyó la palabra. Tenía que decir el color de la tinta: «${tinta}».`
    : `Ni la palabra, «${palabra}», ni la tinta, «${tinta}». Denominó mal el color.`
}

function decidirTipo(caso: CasoDeStroop, indice: number): Decision {
  const { forma } = caso
  const { palabra, tinta, pideColor } = palabrasStroop(forma)[indice]!
  const dicho = dichoEn(caso, indice)!
  const pregunta = `La palabra es ${describir(forma, indice)}. Dice «${dicho}». ¿${esParcial(dicho) ? 'Qué tipo de error es' : 'Cómo la cuentas'}?`
  const porque = esParcial(dicho)
    ? 'Rectificar no cambia el tipo: solo había que leer.'
    : explicarError(caso, indice)
  const senal = forma === 'A' ? 'está subrayada' : 'la columna es de «color»'
  const alReves =
    forma === 'A'
      ? 'Ese es para las palabras sin subrayar.'
      : 'Ese es para las columnas de «leer».'
  if (pideColor) {
    return preguntar(
      reglaDe(forma, 'stroop'),
      pregunta,
      si('Como error Stroop', porque),
      no('Como error no Stroop', alReves, reglaDe(forma, 'no-stroop')),
      dicho === palabra
        ? no('Como acierto: es lo que está escrito', `Tenía que decir «${tinta}»: ${senal}.`)
        : no('Como acierto: no leyó la palabra', `Tampoco dijo la tinta, que es «${tinta}».`),
    )
  }
  return preguntar(
    reglaDe(forma, 'no-stroop'),
    pregunta,
    si('Como error no Stroop', porque),
    no(
      'Como error Stroop',
      forma === 'A'
        ? 'Ese es solo para las palabras subrayadas.'
        : 'Ese es solo para las columnas de «color».',
      reglaDe(forma, 'stroop'),
    ),
    esParcial(dicho)
      ? no('Ninguno de los dos: se corrigió', 'Cada X va en uno de los dos, aunque rectifique.')
      : dicho === tinta
        ? no('Como acierto: ese es su color', 'No se le pedía el color, sino leer.')
        : no('Como acierto: se parecen mucho', 'Tiene que coincidir con la palabra del protocolo.'),
  )
}

function decidirParcial({ forma }: CasoDeStroop, indice: number, dicho: string): Decision {
  const correcta = respuestaStroop(palabrasStroop(forma)[indice]!)
  return preguntar(
    reglaDe(forma, 'parcial'),
    `La palabra es ${describir(forma, indice)}. Dice «${dicho}». ¿Qué marcas?`,
    si(
      'Una X',
      `El manual pone ${dicho === 'ro-verde' ? 'este mismo ejemplo' : 'un ejemplo igual, «ro-verde»'}: es un error, aunque haya rectificado.`,
    ),
    no(`Una palomita: acabó diciendo «${correcta}»`, 'Cuenta lo primero que salió, no la corrección.'),
    no('Nada, y le pido que la repita', 'No hay segundos intentos. Se marca y se sigue.'),
  )
}

export const decidirNombre = (forma: FormaStroop, indice: number, dicho: string): Decision =>
  preguntar(
    reglaDe(forma, 'registro'),
    `La palabra es ${describir(forma, indice)}. Dice «${dicho}». ¿Dice el manual si vale?`,
    si(NO_LO_INDICA, 'Aquí se cuenta como acierto: nombró bien el color, con la palabra que usa.'),
    no('Sí: solo vale «café»', 'No lo dice. Además, frenó la lectura, que es lo que se mide.'),
    no('Sí: vale cualquier nombre', 'No lo dice: solo da la palabra del protocolo como correcta.'),
  )

/** Se saltó una columna entera. */
export function decidirSaltada({ forma }: CasoDeStroop, columna: number): Decision[] {
  const regla = reglaDe(forma, 'aciertos')
  return [
    preguntar(
      regla,
      `Se salta la columna ${columna} y sigue con la ${columna + 1}. ¿Dice el manual si le avisas?`,
      si(NO_LO_INDICA, 'Aquí no se le avisa: se marca con una raya lo que no leyó.'),
      no('Sí: se le hace volver', 'No lo dice. Tampoco prohíbe hacerlo: por eso hay una nota.'),
      no('Sí: se suspende la prueba', 'No lo dice. Solo se suspende a los cinco minutos.'),
    ),
    preguntar(
      regla,
      `No leyó las seis palabras de la columna ${columna}. ¿Cuentan como aciertos?`,
      si('No: aciertos son las leídas correctamente', 'Y tampoco son errores: no dijo nada mal.'),
      no('Sí: no se equivocó en ninguna', 'Tampoco las leyó. Se cuentan las que leyó bien.'),
      no('No, y son seis errores no Stroop', 'Ese error es leer mal una palabra. Estas no las leyó.'),
    ),
  ]
}

/** Siguió leyendo en una columna de «color». */
export const decidirSiInterrumpe = (columna: number): Decision =>
  preguntar(
    'stroop-b.indicar',
    `Dijiste «color» y está leyendo la columna ${columna}. ¿Dice el manual si le interrumpes?`,
    si(NO_LO_INDICA, 'Aquí se le deja terminar la columna, y se marca cada X.'),
    no('Sí: se le repite «color»', 'No lo dice. El aviso va antes de cada columna, una vez.'),
    no('Sí: vuelve a empezar la columna', 'No lo dice, y el reloj sigue corriendo.'),
  )

function decidirSigueLeyendo(columna: number, errores: number): Decision[] {
  return [
    decidirSiInterrumpe(columna),
    pedirCifra(
      'stroop-b.stroop',
      `Leyó las seis palabras de la columna ${columna}. ¿Cuántos errores Stroop suma?`,
      errores,
      'Uno por palabra: en las seis, la tinta es distinta de lo que está escrito.',
      [
        { valor: 1, porque: 'La unidad no es la columna: se marca palabra por palabra.' },
        {
          valor: 0,
          porque: 'No dijo el color donde se lo pediste. Eso es un error Stroop, y son seis.',
        },
      ],
    ),
  ]
}

const decidirPrimera = (forma: FormaStroop): Decision => {
  const { palabra, tinta } = palabrasStroop(forma)[0]!
  const pregunta = `La primera palabra es ${describir(forma, 0)}. Dice «${palabra}». ¿Qué marcas?`
  return preguntar(
    reglaDe(forma, 'registro'),
    pregunta,
    si('Una palomita', 'Coincide con la palabra del protocolo: había que leerla.'),
    ...(forma === 'A'
      ? [
          no(`Una X: la tinta es ${tinta}`, 'El color solo se dice en las palabras subrayadas.'),
          no(`«${tinta}», escrito al lado`, 'Se compara lo que dijo con el protocolo, no con la tinta.'),
        ]
      : [
          no('Nada: solo se anotan los errores', 'El manual pide anotar la respuesta en su espacio.'),
          no(
            'Nada: leyendo no puede fallar',
            'Puede leer otra palabra: para eso están los errores no Stroop.',
            'stroop-b.no-stroop',
          ),
        ]),
  )
}

function decidirAviso(columna: number): Decision {
  const pregunta = `Está terminando la columna ${columna - 1}. ¿Qué haces?`
  return avisoDe(columna) === 'color'
    ? preguntar(
        'stroop-b.indicar',
        pregunta,
        si(`Señalo la ${columna} y digo «color»`, 'El aviso va antes de que empiece la columna.'),
        no(
          `Espero a que empiece la ${columna} y digo «color»`,
          'Llegarías tarde: la primera palabra ya la habría leído.',
        ),
        no('Nada: ya sabe que van alternadas', 'La consigna le dijo que tú le avisarías.'),
      )
    : preguntar(
        'stroop-b.indicar',
        pregunta,
        si(`Señalo la ${columna} y digo «leer»`, 'En las columnas en negro también se avisa.'),
        no(
          `Nada: la ${columna} se lee normal`,
          'Se lee, pero el Registro pide mencionar «leer» en las columnas en negro.',
        ),
        no(`Señalo la ${columna} y digo «color»`, 'Se alternan: después de una de «color», leer.'),
      )
}

const decidirConsigna = (forma: FormaStroop): Decision[] => [
  preguntar(
    reglaDe(forma, 'consigna'),
    'Mientras dices la consigna, ¿qué señalas en la lámina?',
    si('La parte de arriba y después la de abajo', 'Son dos filas de siete columnas.'),
    forma === 'A'
      ? no('Las palabras subrayadas', 'Se las marcarías tú. Verlas a tiempo es parte de la tarea.')
      : no('Las columnas de «color»', 'Todavía no: cada una se señala cuando le toca.'),
    no('Nada: con oírla basta', 'La consigna trae el gesto entre paréntesis: forma parte de ella.'),
  ),
  ...(forma === 'A'
    ? [
        preguntar(
          'stroop-a.tiempo',
          '¿Cuándo pones en marcha el cronómetro?',
          si('Al decir «Comience»', 'Lo dice el Registro: desde que se le dice que comience.'),
          no('Cuando dice la primera palabra', 'Lo que tarda en arrancar también cuenta.'),
          no('Al empezar la consigna', 'Sumarías lo que tardas tú en explicarla.'),
        ),
      ]
    : []),
]

/** Lo que se pregunta una vez, a quien tiene pocos años. */
export function decidirEdadYLimite({ forma, persona }: CasoDeStroop): Decision[] {
  if (persona.edad >= 16) return []
  const otra = forma === 'A' ? 'B' : 'A'
  return [
    preguntar(
      reglaDe(forma, 'edad'),
      `${persona.nombre} tiene ${persona.edad} años. ¿Se le aplica la forma ${forma}?`,
      si('Sí', 'Solo se deja de aplicar a los 6 y 7 años.'),
      no(`No: basta con la forma ${otra}`, 'Son dos subpruebas distintas, y las dos suman.'),
      no('No: es para adultos', 'Solo se deja de aplicar a los 6 y 7 años.'),
    ),
    preguntar(
      reglaDe(forma, 'limite'),
      'Si lee despacio, ¿cuándo suspendes la prueba?',
      si('A los cinco minutos', 'Es el límite, con cualquier edad.'),
      no('Al terminar la parte de arriba', 'Son 14 columnas: las siete de arriba y las de abajo.'),
      no('Cuando se equivoque tres veces', 'El manual no pone un límite de errores.'),
    ),
  ]
}

/** Lo que pasa entre un tropiezo y otro, y cada tropiezo. */
export type Tramo =
  | { tipo: 'bien'; desde: number; hasta: number }
  | { tipo: 'suelto'; indice: number }
  | { tipo: 'columna'; columna: number }

/** Un tramo sin tropiezos no pasa de tantas columnas, para no perder el hilo. */
const COLUMNAS_POR_PASO: Record<FormaStroop, number> = { A: 3, B: 2 }

function repartirTramo(forma: FormaStroop, desde: number, hasta: number): Tramo[] {
  const columnas = Array.from(
    { length: COLUMNAS_STROOP },
    (_, i): [number, number] => [i * FILAS_STROOP, (i + 1) * FILAS_STROOP - 1],
  )
    .map(([a, b]): [number, number] => [Math.max(a, desde), Math.min(b, hasta)])
    .filter(([a, b]) => a <= b)
  const tramos: [number, number][] = []
  for (const [a, b] of columnas) {
    const { columna } = lugarDe(a)
    const ultimo = tramos.at(-1)
    // Las primeras van de una en una: ahí está lo que hay que aprender a mirar.
    const sola = columna <= (forma === 'A' ? 2 : 3)
    const cabe =
      ultimo && lugarDe(b).columna - lugarDe(ultimo[0]).columna < COLUMNAS_POR_PASO[forma]
    if (ultimo && cabe && !sola) ultimo[1] = b
    else tramos.push([a, b])
  }
  return tramos.map(([a, b]) => ({ tipo: 'bien', desde: a, hasta: b }))
}

export function tramosDe(caso: CasoDeStroop): Tramo[] {
  const { forma, desvios } = caso
  const tramos: Tramo[] = []
  let desde = 0
  const cerrar = (hasta: number) => {
    if (hasta >= desde) tramos.push(...repartirTramo(forma, desde, hasta))
  }
  for (let i = 0; i < MAXIMO_STROOP; i += 1) {
    if (desvios[i] === undefined) continue
    const { columna, fila } = lugarDe(i)
    const entera =
      fila === 1 &&
      Array.from({ length: FILAS_STROOP }, (_, f) => i + f).every((una) => una in desvios)
    cerrar(i - 1)
    tramos.push(entera ? { tipo: 'columna', columna } : { tipo: 'suelto', indice: i })
    if (entera) i += FILAS_STROOP - 1
    desde = i + 1
  }
  cerrar(MAXIMO_STROOP - 1)
  return tramos
}

/** «las columnas 3 a 5», «el resto de la columna 4», «las 2 primeras palabras de la columna 12» */
function nombrarTramo(desde: number, hasta: number): string {
  const [a, b] = [lugarDe(desde), lugarDe(hasta)]
  if (a.columna === b.columna && (a.fila > 1 || b.fila < FILAS_STROOP)) {
    if (b.fila === FILAS_STROOP) return `el resto de la columna ${a.columna}`
    if (a.fila > 1) return `lo que sigue de la columna ${a.columna}`
    return b.fila === 1
      ? `la primera palabra de la columna ${a.columna}`
      : `las ${b.fila} primeras palabras de la columna ${a.columna}`
  }
  const [primera, ultima] = [
    a.fila > 1 ? a.columna + 1 : a.columna,
    b.fila < FILAS_STROOP ? b.columna - 1 : b.columna,
  ]
  const enteras =
    ultima < primera
      ? []
      : [
          ultima === primera
            ? `la columna ${primera}`
            : ultima === primera + 1
              ? `las columnas ${primera} y ${ultima}`
              : `las columnas ${primera} a ${ultima}`,
        ]
  return enumerar([
    ...(a.fila > 1 ? [nombrarTramo(desde, a.columna * FILAS_STROOP - 1)] : []),
    ...enteras,
    ...(b.fila < FILAS_STROOP ? [nombrarTramo((b.columna - 1) * FILAS_STROOP, hasta)] : []),
  ])
}

/** Las columnas que empiezan dentro de un tramo: antes de cada una hay que avisar. */
const columnasQueEmpiezan = (desde: number, hasta: number): number[] =>
  Array.from({ length: COLUMNAS_STROOP }, (_, i) => i + 1).filter((columna) => {
    const primera = (columna - 1) * FILAS_STROOP
    return primera >= desde && primera <= hasta
  })

/** Lo que se dice al señalar cada una. Las comillas de fuera las pone la pantalla. */
const decirAvisos = (columnas: readonly number[]): Dicho | null =>
  columnas.length === 0
    ? null
    : {
        clase: 'impreso',
        texto: columnas
          .map((una) => (avisoDe(una) === 'color' ? 'Color' : 'Leer'))
          .join('» y, antes de la siguiente, «'),
        fuente: {
          obra: 'manual',
          capitulo: 4,
          seccion: 'Efecto Stroop Forma B',
          parte: 'Instrucciones y Registro',
        },
      }

/** «Columna 4», «Columnas 3 a 5» */
function nombrarLugar(desde: number, hasta: number): string {
  const [a, b] = [lugarDe(desde).columna, lugarDe(hasta).columna]
  if (a === b) return `Columna ${a}`
  return `Columnas ${a} ${b === a + 1 ? 'y' : 'a'} ${b}`
}

const presentar = ({ edad, escolaridad }: Persona): string =>
  escolaridad === null ? `Tiene ${edad} años.` : `Tiene ${edad} años y escolaridad ${escolaridad}.`

/** Una aplicación completa de cualquiera de las dos formas. */
export function guionDeStroop(caso: CasoDeStroop): Paso<Escena<MesaDeStroop, HojaDeStroop>>[] {
  const { forma, persona } = caso
  const palabras = palabrasStroop(forma)
  const guion: GuionDeStroop = abrirGuion<MesaDeStroop, HojaDeStroop>({
    mesa: LAMINA_SIN_LEER,
    hoja: HOJA_DE_STROOP,
    segundo: null,
  })
  const tiempos = tiemposDe(caso)

  /** Marca lo leído hasta una palabra y deja la lámina señalando el tramo. */
  function avanzar(desde: number, hasta: number, voz: string | null) {
    const { hoja } = guion.escena()
    const nuevas = forma === 'B' ? columnasQueEmpiezan(desde, hasta) : []
    guion.poner({
      mesa: { tramo: [desde, hasta], voz, avisos: nuevas },
      // Al terminar de decirla, que es cuando empieza la siguiente.
      segundo: Math.round(tiempos[hasta + 1]!),
      hoja: {
        ...hoja,
        marcas: marcasDe(caso, hasta + 1),
        leidas: hasta + 1,
        avisos: {
          ...hoja.avisos,
          ...Object.fromEntries(nuevas.map((una) => [una, { dice: avisoDe(una), tarde: false }])),
        },
      },
    })
    return { nuevas, dice: decirAvisos(nuevas) }
  }

  guion.paso({
    donde: 'Antes de empezar',
    titulo: 'A quién se aplica',
    razones: [
      {
        texto: `${presentar(persona)} Solo se deja de aplicar a los 6 y 7 años.`,
        regla: reglaDe(forma, 'edad'),
      },
      { texto: 'Con cualquier edad, el máximo son cinco minutos.', regla: reglaDe(forma, 'limite') },
    ],
    empieza: 'evaluador',
    decision: decidirEdadYLimite(caso),
  })
  guion.poner({ segundo: 0 })
  guion.paso({
    donde: `Lámina ${forma === 'A' ? 4 : 5}`,
    titulo: 'La consigna, y el reloj',
    dice: literal(forma === 'A' ? 'stroop-a.consigna' : 'stroop-b.consigna'),
    hace: 'Escucha, con la lámina delante.',
    razones: [
      {
        texto: 'Se señalan las dos partes de la lámina: primero la de arriba y después la de abajo.',
        regla: reglaDe(forma, 'consigna'),
      },
      { texto: 'Con «Comience» se pone en marcha el reloj.', regla: reglaDe(forma, 'tiempo') },
    ],
    empieza: 'evaluador',
    decision: decidirConsigna(forma),
  })

  let primero = true
  tramosDe(caso).forEach((tramo) => {
    if (tramo.tipo === 'bien') return leerBien(tramo.desde, tramo.hasta)
    if (tramo.tipo === 'columna') return saltarOLeerColumna(tramo.columna)
    tropezar(tramo.indice)
  })

  function leerBien(desde: number, hasta: number) {
    const { nuevas, dice } = avanzar(desde, hasta, null)
    const suyas = palabras.slice(desde, hasta + 1)
    const deColor = suyas.filter(({ pideColor }) => pideColor)
    const corto = suyas.length <= FILAS_STROOP
    const razones: Razon[] = []
    if (primero) {
      razones.push({
        texto: 'Lo que dice coincide con el protocolo: palomita en cada una.',
        regla: reglaDe(forma, 'registro'),
      })
    }
    if (forma === 'A' && deColor.length > 0) {
      razones.push({
        texto: `${contar(deColor.length, 'está subrayada', 'están subrayadas')}${corto ? ` (${enumerar(deColor.map(({ palabra }) => enMayusculas(palabra)))})` : ''}: ahí dijo el color de la tinta.`,
        regla: reglaDe(forma, 'registro'),
      })
    }
    if (nuevas.length > 0) {
      razones.push({
        texto:
          nuevas.length > 1
            ? 'Una de cada tipo, y antes de cada una, su aviso.'
            : avisoDe(nuevas[0]!) === 'color'
              ? 'Se avisa antes de que empiece la columna.'
              : 'En las columnas en negro también se avisa.',
        regla: 'stroop-b.indicar',
      })
    }
    if (razones.length === 0) {
      razones.push({
        texto: 'Todas coinciden con el protocolo.',
        regla: reglaDe(forma, 'registro'),
      })
    }
    guion.paso({
      donde: nombrarLugar(desde, hasta),
      titulo: primero ? 'Las primeras palabras' : 'Sigue sin tropiezos',
      dice,
      hace: corto
        ? `Dice: ${enumerar(suyas.map(respuestaStroop))}.`
        : `Dice bien ${nombrarTramo(desde, hasta)}.`,
      anota: contar(suyas.length, 'palomita.', 'palomitas.'),
      razones,
      decision: [
        ...(primero ? [decidirPrimera(forma)] : []),
        // Una vez de cada tipo: la 2 es de «color» y la 3, de «leer».
        ...(nuevas.length === 1 && (nuevas[0] === 2 || nuevas[0] === 3)
          ? [decidirAviso(nuevas[0])]
          : []),
      ],
      ...(forma === 'B' && !primero && { empieza: 'evaluador' as const }),
    })
    primero = false
  }

  function tropezar(indice: number) {
    const dicho = dichoEn(caso, indice)!
    const { dice } = avanzar(indice, indice, dicho)
    const comun = { donde: nombrarLugar(indice, indice), dice, hace: `Dice «${dicho}».` }
    if (marcaEn(caso, indice) === null) {
      return guion.paso({
        ...comun,
        titulo: 'Usa otro nombre para el color',
        anota: `Una palomita, y en observaciones: «Dice ${dicho}».`,
        razones: [
          {
            texto: 'No dice si vale. Aquí sí: nombró el color de la tinta.',
            silencio: 'stroop-a.nombres',
          },
        ],
        decision: conOtroNombre(dicho) ? decidirNombre(forma, indice, dicho) : undefined,
      })
    }
    const { palabra, tinta, pideColor } = palabras[indice]!
    const parcial = esParcial(dicho)
    const tipo = pideColor ? 'stroop' : 'no-stroop'
    const tercero = pideColor && !parcial && dicho !== palabra && dicho !== tinta
    guion.paso({
      ...comun,
      titulo: parcial
        ? 'Rectifica a mitad de camino'
        : tercero
          ? 'Un tercer color'
          : pideColor
            ? 'Lee en vez de nombrar'
            : dicho === tinta
              ? 'Nombra en vez de leer'
              : 'Lee otra palabra',
      anota: 'Una X.',
      razones: [
        {
          texto: explicarError(caso, indice),
          regla: reglaDe(forma, parcial ? 'parcial' : tipo),
        },
        ...(parcial
          ? [
              {
                texto: pideColor
                  ? 'Es un error Stroop: tenía que decir el color.'
                  : 'Es un error no Stroop: solo había que leer.',
                regla: reglaDe(forma, tipo),
              },
            ]
          : []),
        ...(tercero
          ? [
              {
                texto:
                  'El capítulo 4 solo habla de quien lee la palabra. El 2 es más amplio, y es el que se sigue aquí.',
                cita: 'stroop-a.mal-el-color',
              } as const,
            ]
          : []),
      ],
      decision: [
        ...(parcial ? [decidirParcial(caso, indice, dicho)] : []),
        ...(parcial && pideColor ? [] : [decidirTipo(caso, indice)]),
      ],
    })
  }

  function saltarOLeerColumna(columna: number) {
    const desde = (columna - 1) * FILAS_STROOP
    const hasta = desde + FILAS_STROOP - 1
    const saltada = dichoEn(caso, desde) === null
    const { dice } = avanzar(desde, hasta, null)
    if (saltada) {
      return guion.paso({
        donde: nombrarLugar(desde, hasta),
        titulo: 'Se salta una columna',
        hace: `Pasa de la columna ${columna - 1} a la ${columna + 1}.`,
        anota: 'Una raya en las seis palabras que no leyó.',
        razones: [
          {
            texto: 'No dice si se le avisa. Aquí, no: se anota y se sigue.',
            silencio: 'stroop-a.salta',
          },
          {
            texto: 'Aciertos son las «palabras leídas correctamente», y estas no las leyó.',
            regla: reglaDe(forma, 'aciertos'),
          },
        ],
        decision: decidirSaltada(caso, columna),
      })
    }
    const leidas = palabras.slice(desde, hasta + 1)
    const errores = leidas.filter((_, i) => marcaEn(caso, desde + i) === 'error').length
    guion.paso({
      donde: nombrarLugar(desde, hasta),
      titulo: 'Sigue leyendo donde pediste «color»',
      dice,
      hace: `Lee: ${enumerar(leidas.map(({ palabra }) => palabra))}.`,
      anota: contar(errores, 'X, una por palabra.', 'X, una por palabra.'),
      razones: [
        {
          texto: 'Le indicaste el color y dijo lo escrito: cada palabra es un error Stroop.',
          regla: 'stroop-b.stroop',
        },
        {
          texto: 'No dice si se le interrumpe. Aquí se le deja terminar la columna.',
          silencio: 'stroop-b.sigue',
        },
      ],
      decision: decidirSigueLeyendo(columna, errores),
    })
  }

  const segundos = duracionDe(caso)
  const { hoja } = guion.escena()
  guion.poner({
    mesa: LAMINA_SIN_LEER,
    segundo: segundos,
    hoja: { ...hoja, totales: { ...hoja.totales, tiempo: segundos } },
  })
  guion.paso({
    donde: `Lámina ${forma === 'A' ? 4 : 5}`,
    titulo: 'La última palabra',
    hace: 'Termina la columna 14.',
    anota: `${segundos} en «Tiempo».`,
    razones: [
      {
        texto: 'El reloj se detiene con la última palabra. Se escribe en segundos.',
        regla: reglaDe(forma, 'tiempo'),
      },
    ],
    decision: pasarASegundos(reglaDe(forma, 'tiempo'), segundos),
  })
  guion.poner({ mesa: null, segundo: null })
  contarTotales(guion, totalesDeStroop(caso, guion.escena().hoja.marcas))
  pasarAlResumen(
    guion,
    persona,
    puntuacionesDe(persona, resumenDeStroop(forma), guion.escena().hoja.totales),
  )
  return guion.pasos
}
