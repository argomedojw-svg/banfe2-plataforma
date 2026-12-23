import { ENSAYOS_POR_LISTA, LISTAS, ordenar, type NumeroDeLista } from '../../motor'
import { enumerar } from '../../ui/textos'
import { contarTotales, pasarAlResumen } from '../cierre'
import { nombrarGrupo, puntuacionesDe, type FilaDeResumen } from '../codigos'
import { anotarEnsayo, HOJA_SIN_ENSAYOS, type HojaDeEnsayos } from '../ensayos'
import {
  abrirGuion,
  CALLA,
  conTusPalabras,
  leerDelProtocolo,
  literal,
  no,
  NO_LO_INDICA,
  pedirCifra,
  preguntar,
  si,
  type Escena,
} from '../guion'
import type { Decision, Paso, Persona, Razon } from '../tipos'
import { SILENCIO, type MesaDeVoz } from '../voz'
import { contarDistintas, contarSaltos, totalesDeOrdenamiento } from './calificacion'
import {
  leerEnsayo,
  listasDe,
  listasQueSobran,
  type CasoDeOrdenamiento,
  type EnsayoLeido,
} from './casos'

export const RESUMEN_DE_ORDENAMIENTO: readonly FilaDeResumen[] = [
  { variable: 'ordenamiento_1', rotulo: 'Lista 1, ensayo', clave: 'ensayo-1' },
  { variable: 'ordenamiento_2', rotulo: 'Lista 2, ensayo', clave: 'ensayo-2' },
  { variable: 'ordenamiento_3', rotulo: 'Lista 3, ensayo', clave: 'ensayo-3' },
]

const POR_QUE_INICIAL: Record<NumeroDeLista, string> = {
  1: 'En la lista 1 todas empiezan con vocal: se dice «una vocal».',
  2: 'En la lista 2 todas empiezan con consonante: se dice «una consonante».',
  3: 'La lista 3 mezcla las dos. La consigna no trae esa versión.',
}

const decir = (palabras: readonly string[]) => enumerar(palabras.map((una) => una.toLowerCase()))
const entreComillas = (palabra: string) => `«${palabra.toLowerCase()}»`

export function decidirListas(caso: CasoDeOrdenamiento): Decision {
  const { persona } = caso
  const { nombre, edad, escolaridad } = persona
  const listas = listasDe(caso)
  const quien = `${nombre} tiene ${edad} años${escolaridad === null ? '' : ` y escolaridad ${escolaridad}`}.`
  const dos = 'Las listas 1 y 2'
  const tres = 'Las listas 1, 2 y 3'
  const ninguna = 'Ninguna: no se aplica a su edad'
  if (listas.length === 3) {
    return preguntar(
      'ordenamiento.listas',
      `${quien} ¿Qué listas le corresponden?`,
      si(tres, `Su grupo es ${nombrarGrupo(persona)}: se aplican las tres.`),
      no(dos, 'Solo dos se aplican a los 8 y 9 años, y de 31 a 55 con escolaridad de 4 a 9.'),
      no(ninguna, 'Solo se deja de aplicar a los 6 y 7 años.'),
    )
  }
  return preguntar(
    'ordenamiento.listas',
    `${quien} ¿Qué listas le corresponden?`,
    si(
      dos,
      escolaridad === null
        ? 'A los 8 y 9 años se aplican únicamente las dos primeras.'
        : 'Entre los 31 y los 55 años, con 4 a 9 de escolaridad, se aplican únicamente las dos primeras.',
    ),
    no(
      tres,
      escolaridad === null
        ? 'La tercera se aplica desde los 10 años.'
        : 'La edad sola no basta: con 10 o más años de escolaridad sí serían tres.',
    ),
    no(ninguna, 'Solo se deja de aplicar a los 6 y 7 años.'),
  )
}

const decidirConsigna = (): Decision =>
  preguntar(
    'ordenamiento.consigna',
    'Vas a empezar con la lista 1. ¿Qué dices?',
    si(
      '«Le voy a decir una serie de palabras, cada una de ellas empieza con una vocal; después de que escuche las palabras, usted tiene que reproducirlas en orden alfabético.»',
      'Es la consigna del manual, con «vocal» porque es la lista 1.',
    ),
    no(
      '«Le voy a decir unas palabras. Después dígalas de la A a la Z. Por ejemplo: ala, elefante, isla.»',
      'El manual no da ningún ejemplo, y este ya le enseña a hacerlo.',
    ),
    no(
      '«Le voy a decir unas palabras. Después repítalas en el mismo orden.»',
      'Eso mide solo cuánto retiene. Aquí tiene que ordenarlas.',
    ),
  )

const decidirInicialDeLaTercera = (): Decision =>
  preguntar(
    'ordenamiento.consigna',
    'La lista 3 mezcla vocales y consonantes. ¿Dice el manual cómo queda la consigna?',
    si(NO_LO_INDICA, 'Solo da «una vocal (o consonante)». Aquí se dice «una vocal o una consonante».'),
    no('Sí: «una vocal», como en la lista 1', 'Sería falso: bata, carro o dado no empiezan por vocal.'),
    no('Sí: se dice que ahora van mezcladas', 'No está en el manual, y le da información de más.'),
  )

const decidirComoLeer = (): Decision =>
  preguntar(
    'ordenamiento.mismo-orden',
    'Vas a leerle la lista otra vez. ¿Cómo la lees?',
    si('En el mismo orden que antes', 'En todos los ensayos se lee en el orden impreso.'),
    no('Ya ordenada, para ayudarle', 'Le darías la respuesta: solo tendría que repetirla.'),
    no('En otro orden, para que no se la aprenda', 'El manual pide el mismo orden en cada ensayo.'),
  )

/** Lo que se decide después de un ensayo. */
export function decidirQueSigue(ensayo: EnsayoLeido): Decision {
  const { lista, ensayo: numero, lograda, dichas, esLaUltimaLista, conAlgoDeMas } = ensayo
  const repetir = 'Leer otra vez la misma lista'
  const terminar = 'Terminar la prueba'
  const otra = `Pasar a la lista ${lista + 1}`
  if (dichas.length === 0) {
    return preguntar(
      'ordenamiento.en-blanco',
      'No recuerda ninguna palabra y pide que se las repitas. ¿Qué haces?',
      si(
        'Leerla otra vez y anotar en el ensayo siguiente',
        'El ensayo 1 queda en blanco, y lo que diga ahora va en el 2.',
      ),
      no(
        'Leerla otra vez y anotar en el ensayo 1',
        'Así parecería que solo necesitó oírla una vez.',
      ),
      no('Decirle que no se puede repetir', 'El manual prevé que lo pida y dice cómo anotarlo.'),
    )
  }
  if (conAlgoDeMas) {
    return preguntar(
      'ordenamiento.ensayo',
      'Dijo las seis en orden, y además una palabra ajena. ¿Dice el manual si la lista está lograda?',
      si(
        NO_LO_INDICA,
        'Pide «reproducir la lista correctamente», sin hablar de este caso. Aquí se pide la lista exacta: se lee otra vez.',
      ),
      no('Sí: el orden es correcto, así que vale', 'El manual no lo aclara en ningún sitio.'),
      no('Sí: una intrusión anula el ensayo', 'Tampoco lo dice. Es la lectura de esta aplicación, no la suya.'),
    )
  }
  if (lograda) {
    return preguntar(
      'ordenamiento.cinco-ensayos',
      `Dijo la lista ${lista} completa y en orden. ¿Qué haces ahora?`,
      si(
        esLaUltimaLista ? terminar : otra,
        esLaUltimaLista
          ? 'La logró y no le corresponden más listas.'
          : 'Los ensayos son para lograrla. Ya lo hizo.',
      ),
      no(repetir, 'Los cinco ensayos son el máximo, no una obligación.'),
      esLaUltimaLista && lista < 3
        ? no(otra, 'Por su grupo le corresponden solo las listas 1 y 2.', 'ordenamiento.listas')
        : no('Pedirle que la repita, para asegurarte', 'Con un ensayo correcto basta.'),
    )
  }
  if (numero === ENSAYOS_POR_LISTA) {
    return preguntar(
      'ordenamiento.todas',
      `Tampoco logró la lista ${lista} en el quinto ensayo. ¿Qué haces ahora?`,
      si(otra, 'Las listas que le corresponden se aplican aunque no haya logrado la anterior.'),
      no(terminar, 'El manual pide seguir con las demás listas.'),
      no('Dar un sexto ensayo', 'El máximo son cinco.', 'ordenamiento.cinco-ensayos'),
    )
  }
  return preguntar(
    'ordenamiento.cinco-ensayos',
    `No dijo bien la lista ${lista}. Lleva ${numero} de 5 ensayos. ¿Qué haces ahora?`,
    si(repetir, 'Tiene hasta cinco ensayos para lograrla.'),
    no(
      esLaUltimaLista ? terminar : otra,
      'Todavía le quedan ensayos en esta lista.',
    ),
    no(
      'Decirle qué palabra falló y que lo intente otra vez',
      'El manual solo prevé leerle la lista de nuevo. Con esa pista, el siguiente ensayo mediría también tu ayuda.',
    ),
  )
}

/** Los motivos y las preguntas de cada cosa que ocurre en un ensayo. */
function explicar(ensayo: EnsayoLeido): { razones: Razon[]; decisiones: Decision[] } {
  const { lista, palabras, dichas, omitidas, desordenadas, conAlgoDeMas } = ensayo
  const razones: Razon[] = []
  const decisiones: Decision[] = []
  const orden = ordenar(LISTAS[lista])
  const deLaLista = palabras.filter(({ tipo }) => tipo === 'de la lista')

  palabras.forEach(({ palabra, tipo }, i) => {
    const ajena = !LISTAS[lista].includes(palabra)
    if (tipo === 'intrusión') {
      const texto = `«${palabra}» no está en la lista: es una intrusión.`
      razones.push({ texto, regla: 'ordenamiento.intrusion' })
      const siguiente = dichas[i + 1]
      const rompe = siguiente !== undefined && palabra > siguiente
      if (rompe) {
        razones.push({
          texto: `Además rompe el orden: ${entreComillas(palabra)} va antes de ${entreComillas(siguiente)}. Aquí se cuenta una sola vez.`,
          silencio: 'ordenamiento.fuera-de-sitio',
        })
      }
      decisiones.push(
        rompe
          ? preguntar(
              'ordenamiento.intrusion',
              `«${palabra}» no está en la lista y, además, rompe el orden. ¿Dice el manual si se cuenta en las dos casillas?`,
              si(NO_LO_INDICA, 'Define cada error por separado. Aquí cuenta una vez, como intrusión.'),
              no('Sí: intrusión y error de orden', 'No lo dice, y un solo error sumaría en dos sitios.'),
              no('Sí: solo como error de orden', 'No está en la lista: es, al menos, una intrusión.'),
            )
          : preguntar(
              'ordenamiento.intrusion',
              `Dijo ${entreComillas(palabra)}. ¿Cómo cuenta?`,
              si('Como intrusión', texto),
              no(
                'Como perseveración',
                'Es la primera vez que la dice. Lo será si vuelve en otro ensayo.',
                'ordenamiento.perseveracion',
              ),
              no(
                'No se anota: no es de la lista',
                'Se anota todo lo que dice, también lo ajeno.',
                'ordenamiento.registro',
              ),
            ),
      )
    }
    if (tipo === 'perseveración') {
      const texto = ajena
        ? `«${palabra}» ya apareció en otro ensayo: desde la segunda vez es perseveración.`
        : `Repite ${entreComillas(palabra)} en el mismo ensayo: es una perseveración.`
      razones.push({ texto, regla: 'ordenamiento.perseveracion' })
      decisiones.push(
        preguntar(
          'ordenamiento.perseveracion',
          ajena
            ? `Vuelve a decir ${entreComillas(palabra)}, la intrusión del ensayo anterior. ¿Cómo cuenta?`
            : `Dice ${entreComillas(palabra)} dos veces en este ensayo. ¿Cómo cuenta la segunda?`,
          si('Como perseveración', texto),
          ajena
            ? no(
                'Como otra intrusión',
                'Solo la primera vez es intrusión. Las siguientes, perseveración.',
                'ordenamiento.intrusion',
              )
            : no(
                'Como error de orden',
                'Es una palabra repetida, no una palabra en otro lugar.',
                'ordenamiento.orden',
              ),
          no('No cuenta: ya está anotada', 'Lleva otro número y suma como perseveración.'),
        ),
      )
    }
  })

  if (conAlgoDeMas) {
    razones.push({
      texto: 'Las seis están en orden, pero sobra una palabra. Aquí no se considera lograda.',
      silencio: 'ordenamiento.exacta',
    })
  }
  const hayHuecos = contarSaltos(lista, dichas) > 0
  if (desordenadas.length > 0 || hayHuecos) {
    const cuales = desordenadas.map(({ palabra }) => {
      const anterior = deLaLista[deLaLista.findIndex((una) => una.palabra === palabra) - 1]!
      return `${entreComillas(palabra)} va antes que ${entreComillas(anterior.palabra)}`
    })
    const porque =
      desordenadas.length > 0
        ? `En el alfabeto, ${enumerar(cuales)}.`
        : `Falta ${enumerar(omitidas.map(entreComillas))}, pero lo que dijo va en orden. Se califica lo que dijo, no lo que omitió.`
    razones.push({ texto: porque, regla: 'ordenamiento.orden' })
    decisiones.push(
      pedirCifra(
        'ordenamiento.orden',
        `Dijo: ${decir(dichas)}. ¿Cuántos errores de orden hay?`,
        desordenadas.length,
        porque,
        [
          {
            valor: desordenadas.length + contarSaltos(lista, dichas),
            porque: 'El salto que deja una palabra olvidada no es un error de orden.',
          },
          {
            valor: contarDistintas(lista, dichas),
            porque:
              'Esas son las que llevan un número distinto del impreso. Solo cuenta la que va antes que la anterior.',
          },
        ],
      ),
    )
  }
  if (razones.length === 0) {
    razones.push({
      texto: `Es el orden del alfabeto: ${decir(orden)}.`,
      regla: 'ordenamiento.ensayo',
    })
  }
  return { razones, decisiones }
}

const presentar = (persona: Persona): string =>
  persona.escolaridad === null
    ? `Tiene ${persona.edad} años.`
    : `Tiene ${persona.edad} años y escolaridad ${persona.escolaridad}.`

export function guionDeOrdenamiento(
  caso: CasoDeOrdenamiento,
): Paso<Escena<MesaDeVoz, HojaDeEnsayos>>[] {
  const { persona, ensayos } = caso
  const listas = listasDe(caso)
  const guion = abrirGuion<MesaDeVoz, HojaDeEnsayos>({
    mesa: null,
    hoja: { ...HOJA_SIN_ENSAYOS, tachadas: listasQueSobran(caso) },
    segundo: null,
  })
  guion.paso({
    donde: 'Antes de empezar',
    titulo: 'Qué listas le corresponden',
    anota:
      listas.length === 3
        ? 'Nada: se aplican las tres.'
        : 'Una raya en la lista 3: no le corresponde.',
    razones: [
      {
        texto: `${presentar(persona)} ${listas.length === 3 ? 'Le corresponden las tres listas.' : 'Le corresponden solo las listas 1 y 2.'}`,
        regla: 'ordenamiento.listas',
      },
    ],
    empieza: 'evaluador',
    decision: decidirListas(caso),
  })

  ensayos.forEach((_, i) => {
    const leido = leerEnsayo(caso, i)
    const { lista, ensayo, dichas, aparte, clave, lograda } = leido
    const anterior = i > 0 ? leerEnsayo(caso, i - 1) : null
    const donde = `Lista ${lista}, ensayo ${ensayo}`
    const palabras = LISTAS[lista]
    const abrir = () =>
      guion.poner({
        mesa: { ...SILENCIO, lee: palabras },
        hoja: { ...guion.escena().hoja, abierto: clave },
      })
    if (ensayo === 1) {
      guion.poner({ mesa: SILENCIO, hoja: { ...guion.escena().hoja, abierto: clave } })
      guion.paso({
        donde: `Lista ${lista}`,
        titulo: 'La consigna',
        dice: literal('ordenamiento.consigna'),
        hace: 'Escucha.',
        razones: [
          lista === 3
            ? { texto: POR_QUE_INICIAL[3], silencio: 'ordenamiento.lista-3' }
            : { texto: POR_QUE_INICIAL[lista], regla: 'ordenamiento.consigna' },
          ...(anterior && !anterior.lograda
            ? [
                {
                  texto: 'La lista anterior no se logró, y se sigue de todos modos.',
                  regla: 'ordenamiento.todas',
                } as const,
              ]
            : []),
        ],
        empieza: 'evaluador',
        decision: [
          ...(anterior ? [decidirQueSigue(anterior)] : [decidirConsigna()]),
          ...(lista === 3 ? [decidirInicialDeLaTercera()] : []),
        ],
      })
      abrir()
      guion.paso({
        donde,
        titulo: `Lee las ${palabras.length} palabras`,
        dice: leerDelProtocolo(`${palabras.join(', ')}.`, 'página de Ordenamiento alfabético'),
        hace: 'Escucha sin hablar.',
        razones: [
          i === 0
            ? {
                texto: 'Con ritmo parejo y sin agruparlas. El manual no da la velocidad.',
                silencio: 'ordenamiento.ritmo',
              }
            : { texto: 'En el orden impreso.', regla: 'ordenamiento.mismo-orden' },
        ],
        empieza: 'evaluador',
      })
    } else {
      abrir()
      const esLaPrimeraVez = ensayos.findIndex((otro) => otro.ensayo === 2) === i
      const primerFallo =
        ensayos.findIndex((otro, n) => otro.ensayo > 1 && ensayos[n - 1]!.dichas.length > 0) === i
      guion.paso({
        donde,
        titulo: 'Lee otra vez la lista',
        dice: leerDelProtocolo(`${palabras.join(', ')}.`, 'página de Ordenamiento alfabético'),
        hace: 'Escucha sin hablar.',
        razones: [
          anterior!.dichas.length === 0
            ? {
                texto: 'El ensayo anterior queda en blanco. Lo que diga ahora va en el siguiente.',
                regla: 'ordenamiento.en-blanco',
              }
            : { texto: 'Tiene hasta cinco ensayos.', regla: 'ordenamiento.cinco-ensayos' },
          ...(esLaPrimeraVez
            ? [{ texto: 'Siempre en el mismo orden.', regla: 'ordenamiento.mismo-orden' } as const]
            : []),
          ...(primerFallo
            ? [
                {
                  texto: 'No dice si se le avisa en qué falló. Aquí, no.',
                  silencio: 'ordenamiento.avisar',
                } as const,
              ]
            : []),
        ],
        empieza: 'evaluador',
        decision: [
          decidirQueSigue(anterior!),
          ...(esLaPrimeraVez ? [decidirComoLeer()] : []),
        ],
      })
    }

    guion.poner({
      mesa: { lee: palabras, dice: dichas, aparte },
      hoja: anotarEnsayo(guion.escena().hoja, clave, dichas),
    })
    if (dichas.length === 0) {
      guion.paso({
        donde,
        titulo: 'No recuerda ninguna y pide que se repitan',
        dice: CALLA,
        hace: `«${aparte}»`,
        anota: `Nada en la columna del ensayo ${ensayo}.`,
        razones: [
          {
            texto: 'El ensayo se deja en blanco, pero cuenta en la numeración.',
            regla: 'ordenamiento.en-blanco',
          },
        ],
        clave: true,
      })
      return
    }
    const { razones, decisiones } = explicar(leido)
    const esLaPrimeraRespuesta = ensayos.findIndex((otro) => otro.dichas.length > 0) === i
    guion.paso({
      donde,
      titulo: lograda ? 'La dice completa y en orden' : 'Todavía no la logra',
      dice: CALLA,
      hace: `«${dichas.join(', ')}.»`,
      anota: `${enumerar(dichas.map((_, lugar) => String(lugar + 1)))}, junto a esas palabras.`,
      razones,
      decision: [
        ...(esLaPrimeraRespuesta
          ? [
              preguntar(
                'ordenamiento.registro',
                `Dice: ${decir(dichas)}. ¿Qué anotas?`,
                si(
                  'En la fila de cada palabra, el lugar en que la dijo',
                  'Se anota el orden de cada una, en la columna de ese ensayo.',
                ),
                no(
                  'Una marca de visto en cada palabra recordada',
                  'Sabrías cuáles dijo, pero no en qué orden, y eso es lo que se califica.',
                ),
                no(
                  'Solo si la lista está bien o mal',
                  'Sin los números no podrías contar los errores de orden.',
                ),
              ),
            ]
          : []),
        ...decisiones,
      ],
    })
  })

  const ultimo = leerEnsayo(caso, ensayos.length - 1)
  guion.poner({ mesa: null, hoja: { ...guion.escena().hoja, abierto: null } })
  guion.paso({
    donde: 'Final',
    titulo: 'No quedan más listas',
    dice: conTusPalabras('Hemos terminado con las palabras. Gracias.'),
    anota: 'Nada más: quedan en blanco los ensayos que no hicieron falta.',
    razones: [
      { texto: 'La logró: no se hacen los ensayos que sobran.', regla: 'ordenamiento.cinco-ensayos' },
    ],
    empieza: 'evaluador',
    decision: decidirQueSigue(ultimo),
  })

  contarTotales(guion, totalesDeOrdenamiento(listas, guion.escena().hoja))
  pasarAlResumen(
    guion,
    persona,
    puntuacionesDe(persona, RESUMEN_DE_ORDENAMIENTO, guion.escena().hoja.totales),
  )
  return guion.pasos
}
