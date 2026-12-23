import { LIMITE_DE_FLUIDEZ } from '../../motor'
import { conMayuscula, contar, enumerar, escribirReloj } from '../../ui/textos'
import { contarTotales, pasarAlResumen } from '../cierre'
import { puntuacionesDe, type FilaDeResumen } from '../codigos'
import {
  abrirGuion,
  CALLA,
  conTusPalabras,
  literal,
  no,
  NO_LO_INDICA,
  preguntar,
  si,
  type Escena,
} from '../guion'
import type { Decision, Paso, Persona, Razon } from '../tipos'
import { SILENCIO, type MesaDeVoz } from '../voz'
import type { CasoDeFluidez, Interes, Tirada } from './casos'
import { HOJA_DE_FLUIDEZ, lineasDe, totalesDeFluidez, type HojaDeFluidez } from './hoja'

export const RESUMEN_DE_FLUIDEZ: readonly FilaDeResumen[] = [
  { variable: 'fluidez_perseveraciones', rotulo: 'Perseveraciones', clave: 'perseveraciones' },
  { variable: 'fluidez_aciertos', rotulo: 'Aciertos', clave: 'aciertos' },
]

const decidirConsigna = (): Decision =>
  preguntar(
    'fluidez.consigna',
    'Tienes la hoja, el lápiz y el cronómetro. ¿Qué dices?',
    si(
      '«Mencione la mayor cantidad de verbos o acciones que pueda en un minuto. Dígalos en infinitivo, como jugar o correr. Comience.»',
      'Están las cuatro condiciones: verbos, todos los posibles, un minuto e infinitivo. Aquí va algo abreviada.',
    ),
    no(
      '«Dígame todas las palabras que se le ocurran en un minuto. Comience.»',
      'Falta lo principal: que sean verbos y en infinitivo.',
    ),
    no(
      '«Dígame las acciones que hace en su casa: cocinar, barrer, lavar. Comience.»',
      'Le marcas un camino y le regalas tres verbos. Los ejemplos del manual son «jugar» y «correr».',
    ),
  )

const decidirInicio = (): Decision =>
  preguntar(
    'fluidez.limite',
    '¿Desde cuándo corre el minuto?',
    si('Desde que dices «Comience»', 'La consigna acaba ahí. Lo que tarda en arrancar también forma parte del minuto.'),
    no('Desde su primer verbo', 'Le regalas los segundos en que busca la primera palabra.'),
    no('Desde que empiezas a dar la consigna', 'Gastarías su minuto en explicarle la tarea.'),
  )

interface Lectura {
  titulo: string
  anota?: string
  razones: readonly Razon[]
  decision: Decision
}

/** Lo que tiene de particular una tirada: la última palabra es la que hay que decidir. */
function leerTirada(interes: Interes, { palabras }: Tirada, { nombre, edad }: Persona): Lectura {
  const { dicha, verbo } = palabras.at(-1)!
  const suya = `«${dicha}»`
  switch (interes) {
    case 'registro':
      return {
        titulo: 'Empieza rápido',
        razones: [
          { texto: 'Todo lo que dice se escribe, en el orden en que lo dice.', regla: 'fluidez.registro' },
        ],
        decision: preguntar(
          'fluidez.registro',
          `Dice ${contar(palabras.length, 'verbo', 'verbos')} en ${palabras.at(-1)!.segundo} segundos. ¿Qué anotas?`,
          si('Cada palabra en su línea, abreviada si hace falta', 'Así podrás ver después qué repite y qué no es un verbo.'),
          no('Un palote por palabra', 'Sin las palabras no sabrás si alguna se repite.'),
          no('Nada todavía: se cuentan al final', 'Al final no recordarás cuáles dijo. Se registra mientras habla.'),
        ),
      }
    case 'parecidos':
      return {
        titulo: 'Dos verbos parecidos',
        razones: [
          { texto: 'La regla habla de «un mismo verbo». Estos se parecen, pero son dos.', regla: 'fluidez.perseveraciones' },
        ],
        decision: preguntar(
          'fluidez.perseveraciones',
          `Dice «${palabras[0]!.dicha}» y enseguida ${suya}. ¿Cómo cuenta la segunda?`,
          si('Como acierto: es otro verbo', 'Perseverar es volver al mismo verbo, no a uno de significado cercano.'),
          no('Como perseveración: significan casi lo mismo', 'La regla habla de «un mismo verbo», no de la misma idea.'),
          no('Como intrusión: no aporta una acción nueva', 'Intrusión es lo que no es un verbo.', 'fluidez.intrusiones'),
        ),
      }
    case 'contexto':
      return {
        titulo: 'Un verbo dentro de una frase',
        razones: [
          { texto: `Tiene ${edad} años: de 6 a 9 se aceptan los verbos con su contexto.`, regla: 'fluidez.contexto' },
        ],
        decision: preguntar(
          'fluidez.contexto',
          `${nombre}, de ${edad} años, dice ${suya}. ¿Cómo cuenta?`,
          si('Como acierto', 'De 6 a 9 años vale con contexto. El manual pone justamente este ejemplo.'),
          no('Como intrusión: no es una sola palabra', 'Hay un verbo dentro, y a esta edad se acepta acompañado.'),
          no(NO_LO_INDICA, 'Sí lo indica, y con este mismo ejemplo.'),
        ),
      }
    case 'conjugado':
      return {
        titulo: 'No lo dice en infinitivo',
        razones: [
          { texto: 'A esta edad también valen las conjugaciones.', regla: 'fluidez.contexto' },
        ],
        decision: preguntar(
          'fluidez.contexto',
          `Ahora dice ${suya}, que no es un infinitivo. ¿Qué haces?`,
          si('Contarlo como acierto y seguir', 'De 6 a 9 años el manual acepta «comiendo», «bailando» o «me baño».'),
          no(`Pedirle que diga «${verbo}»`, 'Le quitas segundos del minuto, y a esta edad ya vale.'),
          no('No contarlo: la consigna pedía infinitivos', 'Con adultos sería dudoso. De 6 a 9 años, el manual lo acepta.'),
        ),
      }
    case 'intrusión':
      return {
        titulo: 'Dice un sustantivo',
        razones: [{ texto: `${conMayuscula(suya)} es un sustantivo, no un verbo.`, regla: 'fluidez.intrusiones' }],
        decision: preguntar(
          'fluidez.intrusiones',
          `Dice ${suya}. ¿Qué haces?`,
          si('Anotarla y marcarla como intrusión', 'Es un sustantivo. Se registra aparte y no suma como acierto.'),
          no('Contarla como «jugar»', 'Se califica la palabra que dijo, no la acción que imaginas.'),
          no('No escribirla: no es un verbo', 'Las intrusiones también se registran: el protocolo pide su número.', 'fluidez.registro'),
        ),
      }
    case 'perseveración':
      return {
        titulo: 'Repite un verbo',
        razones: [
          { texto: `Ya había dicho ${suya}. La primera es acierto; esta, perseveración.`, regla: 'fluidez.perseveraciones' },
        ],
        decision: preguntar(
          'fluidez.perseveraciones',
          `Vuelve a decir ${suya}. ¿Cómo quedan las dos?`,
          si('La primera, acierto; la segunda, perseveración', 'Los aciertos no incluyen perseveraciones, pero la primera vez sí dijo un verbo nuevo.'),
          no('Las dos, perseveración', 'La primera vez era un verbo nuevo: es un acierto.'),
          no('No se anota: ya está en la lista', 'Perderías la perseveración, que pasa a la hoja de resumen.', 'fluidez.registro'),
        ),
      }
    case 'ejemplo':
      return {
        titulo: 'Empieza con tu ejemplo',
        razones: [
          { texto: 'El manual deja dar ejemplos, pero no dice si cuentan. Aquí, sí.', silencio: 'fluidez.ejemplos' },
        ],
        decision: preguntar(
          'fluidez.aciertos',
          `Su primera palabra es ${suya}, que le diste de ejemplo. ¿Dice el manual si cuenta?`,
          si(NO_LO_INDICA, 'Permite dar ejemplos y no los excluye, pero tampoco lo aclara. Aquí cuenta como acierto.'),
          no('Sí: es un acierto', 'Es lo que se hace aquí, pero el manual no llega a decirlo.'),
          no('Sí: no cuenta, porque no se le ocurrió', 'Es razonable, pero el manual no lo dice.'),
        ),
      }
    case 'conjugado sin regla':
      return {
        titulo: 'Un gerundio a los 62 años',
        anota: `${conMayuscula(suya)}, con una raya: ni acierto ni intrusión.`,
        razones: [
          {
            texto: 'La excepción es de 6 a 9 años, pero tampoco es una intrusión: sí es un verbo.',
            silencio: 'fluidez.conjugados',
          },
        ],
        decision: preguntar(
          'fluidez.contexto',
          `Dice ${suya}, y tiene ${edad} años. ¿Dice el manual cómo contarla?`,
          si(NO_LO_INDICA, 'Solo acepta las conjugaciones de 6 a 9 años, y no dice qué son después. Aquí no suma ni como acierto ni como intrusión.'),
          no('Sí: como acierto, igual que en la infancia', 'Esa excepción es solo para el grupo de 6 a 9 años.'),
          no('Sí: como intrusión', 'Intrusión es una palabra que no es un verbo, y esta lo es.', 'fluidez.intrusiones'),
        ),
      }
    case 'tercera vez':
      return {
        titulo: 'El mismo verbo, por tercera vez',
        razones: [
          { texto: 'La primera fue acierto. Cada vuelta posterior cuenta como una: van dos.', silencio: 'fluidez.tres-veces' },
        ],
        decision: preguntar(
          'fluidez.perseveraciones',
          `Dice ${suya} por tercera vez. ¿Aclara el manual cuántas perseveraciones son?`,
          si(NO_LO_INDICA, '«Dos o más veces un mismo verbo» puede leerse como una o como dos. Aquí se cuenta cada vuelta: dos.'),
          no('Sí: tres, una por vez', 'La primera vez no puede serlo: todavía no lo había dicho.'),
          no('Sí: una, porque es un solo verbo', 'Es una lectura posible, pero el manual no la confirma.'),
        ),
      }
  }
}

const escribirMarcas = (lineas: HojaDeFluidez['lineas']) => {
  const [primera] = lineas
  if (lineas.length === 1) {
    const { palabra, marca } = primera!
    if (marca === 'perseveración') return `«${conMayuscula(palabra)}», con una P de perseveración.`
    if (marca === 'intrusión') return `«${conMayuscula(palabra)}», con una I de intrusión.`
    return `«${conMayuscula(palabra)}», en su línea.`
  }
  const repetidas = lineas.filter(({ marca }) => marca === 'perseveración')
  return repetidas.length === 0
    ? 'Una línea para cada una.'
    : `Una línea para cada una. ${enumerar(repetidas.map(({ palabra }) => `«${conMayuscula(palabra)}»`))}, con una P.`
}

export function guionDeFluidez(caso: CasoDeFluidez): Paso<Escena<MesaDeVoz, HojaDeFluidez>>[] {
  const { persona, tiradas, calla, deMas } = caso
  const { nombre } = persona
  const guion = abrirGuion<MesaDeVoz, HojaDeFluidez>({
    mesa: SILENCIO,
    hoja: HOJA_DE_FLUIDEZ,
    segundo: 0,
  })
  const lineas = lineasDe(caso)

  guion.paso({
    donde: 'Antes de empezar',
    titulo: 'La consigna',
    dice: literal('fluidez.consigna'),
    hace: 'Mira al techo un momento.',
    anota: 'Pone en marcha el cronómetro.',
    razones: [
      { texto: 'Verbos, todos los que pueda, en un minuto y en infinitivo.', regla: 'fluidez.consigna' },
      { texto: 'La persona no ve la hoja ni el cronómetro.', silencio: 'fluidez.mesa' },
    ],
    empieza: 'evaluador',
    decision: [
      decidirConsigna(),
      ...(tiradas.some(({ interes }) => interes === 'registro') ? [decidirInicio()] : []),
    ],
  })

  let dichas = 0
  for (const tirada of tiradas) {
    const { palabras, interes } = tirada
    const desde = dichas + 1
    dichas += palabras.length
    const nuevas = lineas.slice(desde - 1, dichas).map(({ palabra, marca }) => ({ palabra, marca }))
    const { hoja } = guion.escena()
    guion.poner({
      mesa: { ...SILENCIO, dice: palabras.map(({ dicha }) => dicha) },
      hoja: { ...hoja, lineas: [...hoja.lineas, ...nuevas] },
      segundo: palabras.at(-1)!.segundo,
    })
    const lectura = interes && leerTirada(interes, tirada, persona)
    guion.paso({
      donde: ubicar(desde, dichas),
      titulo: titularSueltas(nuevas, desde),
      dice: CALLA,
      hace: `«${conMayuscula(palabras.map(({ dicha }) => dicha).join(', '))}.»`,
      anota: escribirMarcas(nuevas),
      razones: razonesSueltas(nuevas),
      ...lectura,
    })
  }

  if (calla !== null) {
    guion.poner({ mesa: SILENCIO, segundo: calla + 6 })
    guion.paso({
      donde: 'Aplicación',
      titulo: 'Se queda en silencio',
      dice: CALLA,
      hace: 'Busca otra palabra sin encontrarla.',
      razones: [
        { texto: 'Aquí se espera sin hablar hasta que se cumpla el minuto.', silencio: 'fluidez.se-calla' },
      ],
      decision: preguntar(
        'fluidez.limite',
        `Van ${escribirReloj(calla + 6)} y ${nombre} calla. ¿Dice el manual si puedes intervenir?`,
        si(NO_LO_INDICA, 'Solo fija el minuto. Aquí se espera sin decir nada, y se anota desde cuándo calla.'),
        no(
          'Sí: preguntar «¿qué otros puede hacer?»',
          'Una frase así existe en Clasificaciones semánticas, no aquí.',
        ),
        no('Sí: terminar, porque ya no dice más', 'Nada permite acortar el minuto: aún puede encontrar otro.'),
      ),
    })
  }

  const [siguiente] = deMas
  guion.poner({ mesa: SILENCIO, segundo: LIMITE_DE_FLUIDEZ })
  guion.paso({
    donde: 'Final',
    titulo: 'Se cumple el minuto',
    dice: conTusPalabras('Gracias, se cumplió el tiempo.'),
    hace: siguiente ? `«${conMayuscula(siguiente.dicha)}…»` : 'Suspira y sonríe.',
    razones: [
      { texto: 'Solo cuenta lo que dijo en un minuto.', regla: 'fluidez.limite' },
      ...(siguiente ? [] : [{ texto: 'El silencio del final también es un dato: anótalo en observaciones.', nota: true as const }]),
    ],
    ...(siguiente && {
      decision: preguntar(
        'fluidez.limite',
        `Se cumple el minuto y ${nombre} empieza a decir «${siguiente.dicha}». ¿Qué haces?`,
        si('Avisar que terminó, sin anotar esa palabra', 'La dijo fuera del minuto: no cuenta.'),
        no('Anotarla: ya la tenía en la boca', 'El límite es igual para todas las personas del baremo.'),
        no('Dejar que siga hasta que se detenga', 'Dirá más verbos que en un minuto, y no podrás compararlos.'),
      ),
    }),
  })

  guion.poner({ mesa: null, segundo: null })
  contarTotales(guion, totalesDeFluidez(guion.escena().hoja))
  pasarAlResumen(
    guion,
    persona,
    puntuacionesDe(persona, RESUMEN_DE_FLUIDEZ, guion.escena().hoja.totales),
    {
      razones: [
        {
          texto: 'Las intrusiones se quedan en el protocolo: la hoja de resumen no las pide.',
          cita: 'general.directas',
        },
      ],
    },
  )
  return guion.pasos
}

function ubicar(desde: number, hasta: number): string {
  if (desde === hasta) return `Palabra ${hasta}`
  return `Palabras ${desde} ${hasta - desde === 1 ? 'y' : 'a'} ${hasta}`
}

function titularSueltas(lineas: HojaDeFluidez['lineas'], desde: number): string {
  if (lineas.some(({ marca }) => marca === 'intrusión')) return 'Otro sustantivo'
  return desde === 1 ? 'Empieza a decir verbos' : 'Sigue diciendo verbos'
}

/** Lo que justifica las palabras sin nada particular. */
function razonesSueltas(lineas: HojaDeFluidez['lineas']): Razon[] {
  const intrusas = lineas.filter(({ marca }) => marca === 'intrusión')
  if (intrusas.length > 0) {
    return [{ texto: `«${conMayuscula(intrusas[0]!.palabra)}» no es un verbo: otra intrusión.`, regla: 'fluidez.intrusiones' }]
  }
  return [
    {
      texto:
        lineas.length === 1
          ? 'Es un verbo y no lo había dicho: un acierto.'
          : 'Son verbos distintos: cada uno es un acierto.',
      regla: 'fluidez.aciertos',
    },
  ]
}
