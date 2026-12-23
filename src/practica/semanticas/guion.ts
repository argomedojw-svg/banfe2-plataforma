import {
  LIMITE_DE_SEMANTICAS,
  PUNTOS_POR_TIPO,
  redondear,
  TIPOS_DE_CATEGORIA,
  type TipoDeCategoria,
} from '../../motor'
import { conMayuscula, contar, escribirNumero, escribirReloj } from '../../ui/textos'
import { contarTotales, decidirRedondeo, explicarRedondeo, pasarAlResumen } from '../cierre'
import { puntuacionesDe, type FilaDeResumen } from '../codigos'
import {
  abrirGuion,
  CALLA,
  conTusPalabras,
  literal,
  no,
  NO_LO_INDICA,
  pedirCifra,
  preguntar,
  si,
  type Escena,
} from '../guion'
import type { Decision, Opcion, Paso, Razon } from '../tipos'
import { conArticulo, enumerarAnimales, LAMINA_3_QUIETA, type MesaDeLamina3 } from './animales'
import { estaEnLaLamina, type CasoDeSemanticas, type GrupoDicho } from './casos'
import {
  animalesDe,
  calificarGrupo,
  cambiarGrupo,
  HOJA_DE_SEMANTICAS,
  llegaADos,
  NOMBRE_DE_TIPO,
  reglaDeTipo,
  totalesDeSemanticas,
  transcribirGrupo,
  validosDe,
  type HojaDeSemanticas,
} from './hoja'

export const RESUMEN_DE_SEMANTICAS: readonly FilaDeResumen[] = [
  { variable: 'semantica_abstractas', rotulo: 'Categorías abstractas', clave: 'abstractas' },
  { variable: 'semantica_total_categorias', rotulo: 'Total de categorías', clave: 'total' },
  { variable: 'semantica_promedio_animales', rotulo: 'Promedio total de animales', clave: 'promedio' },
  { variable: 'semantica_puntuacion_total', rotulo: 'Puntuación total', clave: 'puntuacion' },
]

const decidirConsigna = (): Decision =>
  preguntar(
    'semanticas.consigna',
    'La lámina 3 está en la mesa. ¿Qué dices?',
    si(
      '«Clasifique las figuras de esta lámina. Dígame el criterio y cuáles pertenecen al grupo. Puede volver a usar una figura en otro grupo. Haga todos los que pueda; yo le aviso cuando termine el tiempo.»',
      'Lleva lo esencial: criterio, animales, repetir figuras y todos los grupos posibles. Aquí va abreviada; al aplicar se dice la literal.',
    ),
    no(
      '«Dígame grupos de animales que se parezcan; por ejemplo, los mamíferos. Haga todos los que pueda.»',
      'Le regalas el primer grupo, y es de los que valen tres puntos.',
    ),
    no(
      '«Reparta las 30 figuras en grupos, sin que sobre ni se repita ninguna.»',
      'La consigna permite repetir una figura en otro grupo, y no pide usarlas todas.',
    ),
  )

/** Lo que se hace cuando se calla y todavía queda tiempo. */
export function decidirSiPregunta({ persona: { nombre }, pausa }: CasoDeSemanticas): Decision {
  return preguntar(
    'semanticas.pregunta',
    `Van ${escribirReloj(pausa.segundo)} y ${nombre} lleva un rato en silencio. ¿Qué haces?`,
    si(
      'Preguntar: «¿Qué otras clasificaciones (o agrupaciones) puede hacer?»',
      'Es la pregunta literal del manual para cuando no genera más y todavía queda tiempo.',
    ),
    no(
      'Preguntar: «¿Y cuáles de estos animales ponen huevos?»',
      'Eso es dar un criterio. La pregunta del manual no sugiere ninguno.',
    ),
    no(
      'Esperar en silencio hasta los cinco minutos',
      'No basta con esperar: para este caso, el manual manda hacer una pregunta.',
    ),
  )
}

/** Lo que se hace cuando da la tarea por terminada. */
export const decidirSiTermina = ({ nombre }: { nombre: string }, dice: string): Decision =>
  preguntar(
    'semanticas.limite',
    `${nombre} dice: «${dice}». Todavía no son los cinco minutos. ¿Qué haces?`,
    si(
      'Preguntar otra vez qué otras puede hacer y esperar',
      'El tiempo es de cinco minutos, no «hasta que se canse». Las últimas ideas suelen tardar más.',
    ),
    no('Terminar: ya no tiene más', 'Dejarías fuera lo que se le ocurra en el tiempo que queda.'),
    no(
      'Terminar y anotar cuánto tardó',
      'Aquí el tiempo no se puntúa: es un plazo que se da completo.',
    ),
  )

/** Las tres respuestas, siempre en el mismo orden: es una escala de lo que se ve a lo que se nombra. */
function decidirTipo({ criterio, tipo, lecturas }: GrupoDicho, lugar: number): Decision {
  const opciones = TIPOS_DE_CATEGORIA.map((uno): Opcion => {
    const texto = conMayuscula(uno)
    return uno === tipo ? si(texto, lecturas[uno]) : no(texto, lecturas[uno])
  })
  const pregunta = `Grupo ${lugar}: «${criterio}». ¿De qué tipo es?`
  if (tipo !== null) return { tipo: 'opcion', regla: reglaDeTipo(tipo), pregunta, opciones }
  return {
    tipo: 'opcion',
    regla: 'semanticas.abstracta',
    pregunta,
    opciones: [
      ...opciones,
      si(NO_LO_INDICA, 'Los tres tipos describen algo de los animales, y este habla de quien clasifica.'),
    ],
  }
}

function decidirAjeno(nombre: string, porque: string, { criterio }: GrupoDicho): Decision {
  const suyo = conArticulo(nombre)
  if (!estaEnLaLamina(nombre)) {
    return preguntar(
      'semanticas.corresponde',
      `Mencionó ${suyo}, que no está dibujada. ¿Dice el manual qué hacer?`,
      si(NO_LO_INDICA, `${porque} Aquí se anota y se tacha.`),
      no('Sí: se cuenta, porque es doméstica', 'El manual no prevé animales que no estén en la lámina.'),
      no(
        'Sí: se anula el grupo entero',
        'Ni siquiera con un animal que no corresponde se anula el grupo: solo ese no cuenta.',
      ),
    )
  }
  return preguntar(
    'semanticas.corresponde',
    `En «${criterio}» mencionó ${suyo}. ¿Qué haces?`,
    si(`Tachar ${suyo} y contar los demás`, porque),
    no(`Contar ${suyo}: la dijo dentro del grupo`, porque),
    no('Anular el grupo entero', 'Solo deja de contar el animal que no corresponde.'),
  )
}

function decidirSiCuenta(grupo: GrupoDicho, lugar: number, cortado: boolean): Decision {
  const [unico] = validosDe(grupo)
  return preguntar(
    'semanticas.dos',
    cortado
      ? `El grupo ${lugar} se cortó a los cinco minutos con ${conArticulo(unico!)} y nada más. ¿Cuenta?`
      : `El grupo ${lugar}, «${grupo.criterio}», solo tiene ${conArticulo(unico!)}. ¿Cuenta?`,
    si('No: hacen falta dos figuras', 'Cada categoría debe tener por lo menos dos para tomarla en cuenta.'),
    no(
      cortado ? 'Sí: habría dicho más si lo dejas' : 'Sí: el criterio es bueno',
      cortado
        ? 'Quizá, pero se califica lo que dijo en los cinco minutos.'
        : 'Lo es, pero sin una segunda figura no hay grupo.',
    ),
    no(
      `Sí, con ${contar(PUNTOS_POR_TIPO[grupo.tipo!], 'punto', 'puntos')} y promedio 1`,
      'Al no tomarse en cuenta, tampoco suma puntos ni entra en el promedio.',
    ),
  )
}

function decidirRepetida(grupos: readonly GrupoDicho[], lugar: number): Decision {
  const grupo = grupos[lugar - 1]!
  const primero = grupos[grupo.repite!]!
  const juntos = new Set([...validosDe(primero), ...validosDe(grupo)]).size
  const { una } = NOMBRE_DE_TIPO[primero.tipo!]
  return preguntar(
    'semanticas.repetida',
    `«${grupo.criterio}» está en los grupos ${grupo.repite! + 1} y ${lugar}, con animales distintos. ¿Cómo cuenta?`,
    si(
      `Una sola ${una}, con ${juntos} animales`,
      'Las dos son la misma categoría: se cuenta una vez y se suman los animales.',
    ),
    no(
      `Dos ${NOMBRE_DE_TIPO[primero.tipo!].varias}, cada una con los suyos`,
      'Repetir el criterio no es tener otra idea. Contaría dos veces lo mismo.',
    ),
    no(
      `Una sola ${una}, con ${validosDe(primero).length} animales`,
      'Se pierden los del segundo grupo, y el manual manda sumarlos.',
    ),
  )
}

const decidirSiSonLaMisma = (grupos: readonly GrupoDicho[], lugar: number): Decision => {
  const otro = grupos[grupos[lugar - 1]!.seParece!]!
  return preguntar(
    'semanticas.repetida',
    `Antes dijo «${otro.criterio}» y ahora «${grupos[lugar - 1]!.criterio}». ¿Dice el manual si es la misma categoría?`,
    si(
      NO_LO_INDICA,
      'Su ejemplo repite el criterio palabra por palabra. Aquí se cuentan dos: una describe y la otra nombra.',
    ),
    no('Sí: son la misma, y se juntan', 'Es una lectura posible, pero el manual no la da.'),
    no('Sí: son dos, porque cambian los animales', 'Los animales no deciden: puede haber dos grupos iguales con criterios distintos.'),
  )
}

/** Lo que se pregunta al anotar. En cada caso, una dificultad distinta del registro. */
function decidirRegistro({ grupos }: CasoDeSemanticas, lugar: number): Decision | undefined {
  const grupo = grupos[lugar - 1]!
  const { criterio } = grupo
  if (grupo.repite !== null) {
    return preguntar(
      'semanticas.registro',
      `Vuelve a decir «${criterio}», con otros animales. ¿Dónde lo anotas?`,
      si(
        `En el grupo ${lugar}, con su criterio y sus animales`,
        'Durante la aplicación se anota lo que dice. Juntar las repetidas viene después, al calificar.',
      ),
      no(
        `En el grupo ${grupo.repite + 1}, debajo de los otros`,
        'El resultado sería el mismo, pero borras que volvió a la misma idea.',
      ),
      no('En ningún sitio: ya la había dicho', 'Perderías sus animales, y el manual manda sumarlos.'),
    )
  }
  const parecido = grupos.findIndex(({ seParece }) => seParece === lugar - 1)
  if (parecido > 0) {
    return preguntar(
      'semanticas.registro',
      `Dice «${criterio}». ¿Qué escribes en «Criterio»?`,
      si(`«${criterio}», tal como lo dijo`, 'El tipo sale de cómo lo dice: aquí describe dónde viven.'),
      no(
        `«${grupos[parecido]!.criterio}», que es más corto`,
        'Cambias una funcional por una abstracta: tres puntos en lugar de dos.',
      ),
      no('Solo «mar»: ya se entiende', 'Al calificar no sabrás si describió o si nombró una clase.'),
    )
  }
  if (lugar === 1 && grupos.every(({ repite, seParece }) => repite === null && seParece === null)) {
    return preguntar(
      'semanticas.registro',
      'Ya dijo el primer grupo. ¿Qué anotas en su columna?',
      si('El criterio y cada animal', 'El manual pide las dos cosas, en una columna por grupo.'),
      no(
        `El criterio y un ${grupo.animales.length}`,
        'Sin los nombres no podrás revisar si todos corresponden.',
      ),
      no('Los animales, y el criterio ya lo deduciré', 'Los mismos animales caben en varios criterios.'),
    )
  }
  return undefined
}

function razonesDelTipo(grupo: GrupoDicho): Razon[] {
  if (grupo.tipo === null) {
    return [
      {
        texto: 'No describe a los animales: habla de quien clasifica. Se queda sin tipo y sin puntos.',
        silencio: 'semanticas.personal',
      },
    ]
  }
  return [{ texto: grupo.lecturas[grupo.tipo], regla: reglaDeTipo(grupo.tipo) }]
}

const escribirPuntos = (tipo: TipoDeCategoria) =>
  `${contar(PUNTOS_POR_TIPO[tipo], 'punto', 'puntos')} en la casilla ${conMayuscula(tipo)[0]}`

/** Un grupo al calificarlo: qué se anota, por qué y qué se pregunta. */
function calificarPasoAPaso({ grupos }: CasoDeSemanticas, lugar: number) {
  const grupo = grupos[lugar - 1]!
  const { criterio, tipo, ajenos, repite, seParece, animales } = grupo
  const titulo = `«${criterio}»`
  if (repite !== null) {
    return {
      titulo: `${titulo}, otra vez`,
      anota: `Se junta con el grupo ${repite + 1}: una sola categoría, con los animales de los dos.`,
      razones: [
        { texto: 'Es la misma categoría con otros animales: se cuenta una vez.', regla: 'semanticas.repetida' },
      ] satisfies Razon[],
      decision: [decidirRepetida(grupos, lugar)],
    }
  }
  if (!llegaADos(grupo)) {
    const cortado = animales.length > animalesDe(grupo).length
    return {
      titulo: `${titulo}: una sola figura`,
      anota: 'Sin puntos: no se toma en cuenta.',
      razones: [
        { texto: 'Una categoría necesita dos figuras por lo menos.', regla: 'semanticas.dos' },
        ...(cortado
          ? [
              {
                texto: 'Se califica lo que dijo antes del límite.',
                silencio: 'semanticas.a-medias',
              } as const,
            ]
          : []),
      ] satisfies Razon[],
      decision: [decidirSiCuenta(grupo, lugar, cortado)],
    }
  }
  const [ajeno] = Object.entries(ajenos)
  return {
    titulo: tipo === null ? titulo : `${titulo}: ${tipo}`,
    anota: [
      ...(tipo === null ? ['Sin tipo y sin puntos.'] : [`${escribirPuntos(tipo)}.`]),
      ...(ajeno ? [`Tacha ${conArticulo(ajeno[0])}: quedan ${validosDe(grupo).length}.`] : []),
    ].join(' '),
    razones: [
      ...razonesDelTipo(grupo),
      ...(ajeno
        ? [
            estaEnLaLamina(ajeno[0])
              ? ({ texto: ajeno[1], regla: 'semanticas.corresponde' } as const)
              : ({ texto: ajeno[1], silencio: 'semanticas.no-esta' } as const),
          ]
        : []),
      ...(seParece === null
        ? []
        : [
            {
              texto: `Se parece al grupo ${seParece + 1}, pero cambia de tipo. Aquí se cuentan los dos.`,
              silencio: 'semanticas.sinonimas',
            } as const,
          ]),
    ] satisfies Razon[],
    decision: [
      decidirTipo(grupo, lugar),
      ...(ajeno ? [decidirAjeno(ajeno[0], ajeno[1], grupo)] : []),
      ...(seParece === null ? [] : [decidirSiSonLaMisma(grupos, lugar)]),
    ],
  }
}

const DE_LA_INFANCIA = 7

const decidirAbstractas = ({ nombre, edad }: { nombre: string; edad: number }): Decision =>
  preguntar(
    'semanticas.edad',
    `${nombre} tiene ${edad} años. ¿Qué haces con el número de abstractas en la hoja de resumen?`,
    si(
      'No sumarlo al área prefrontal anterior; en la puntuación total sigue contando',
      'A los 6 y 7 años solo se aparta de esa área. Los tres puntos ya están en la puntuación total.',
    ),
    no(
      'Quitarlo de todo: a esa edad no cuentan',
      'El manual solo lo aparta del área prefrontal anterior.',
    ),
    no('Pasarlo a código, como en cualquier edad', 'La tabla A de 6 y 7 años no tiene esa fila.'),
  )

export function guionDeSemanticas(
  caso: CasoDeSemanticas,
): Paso<Escena<MesaDeLamina3, HojaDeSemanticas>>[] {
  const { persona, grupos, pausa, seRinde } = caso
  const { nombre, edad } = persona
  const guion = abrirGuion<MesaDeLamina3, HojaDeSemanticas>({
    mesa: LAMINA_3_QUIETA,
    hoja: HOJA_DE_SEMANTICAS,
    segundo: 0,
  })

  guion.paso({
    donde: 'Antes de empezar',
    titulo: 'La consigna',
    dice: literal('semanticas.consigna'),
    hace: 'Recorre los dibujos con la vista.',
    anota: 'Pone en marcha el cronómetro.',
    razones: [
      { texto: 'Pide el criterio y los animales, sin poner ejemplos.', regla: 'semanticas.consigna' },
      { texto: 'La lámina se queda delante de la persona.', silencio: 'semanticas.mesa' },
    ],
    empieza: 'evaluador',
    decision: decidirConsigna(),
  })

  grupos.forEach((grupo, i) => {
    const lugar = i + 1
    const dichos = animalesDe(grupo)
    const cortado = grupo.animales.length > dichos.length
    const { hoja } = guion.escena()
    guion.poner({
      mesa: { ...LAMINA_3_QUIETA, criterio: grupo.criterio, animales: dichos },
      hoja: { ...hoja, grupos: [...hoja.grupos, transcribirGrupo(grupo, LIMITE_DE_SEMANTICAS)] },
      segundo: cortado ? LIMITE_DE_SEMANTICAS : grupo.animales.at(-1)!.segundo,
    })
    const anota = `«${grupo.criterio}» y ${contar(dichos.length, 'animal', 'animales')} en el grupo ${lugar}.`
    if (cortado) {
      guion.paso({
        donde: `Grupo ${lugar}`,
        titulo: 'Se cumplen los cinco minutos',
        dice: conTusPalabras('Se terminó el tiempo. Muchas gracias.'),
        hace: `«${grupo.criterio}: ${enumerarAnimales(dichos)}…»`,
        anota,
        razones: [
          { texto: 'El límite llega aunque esté a mitad de un grupo.', regla: 'semanticas.limite' },
          { texto: 'Lo que dijo hasta ahí queda escrito.', silencio: 'semanticas.a-medias' },
        ],
        decision: preguntar(
          'semanticas.limite',
          `Van ${escribirReloj(LIMITE_DE_SEMANTICAS)} y ${nombre} acaba de empezar otro grupo. ¿Qué haces?`,
          si('Avisar que terminó el tiempo', 'Son cinco minutos para todas las personas.'),
          no('Dejar que acabe ese grupo', 'Tendría más tiempo que las personas del baremo.'),
          no('Cortar y borrar el grupo', 'Lo que dijo a tiempo se queda. Si cuenta o no, se ve al calificar.'),
        ),
      })
      return
    }
    guion.paso({
      donde: `Grupo ${lugar}`,
      titulo: grupo.repite === null ? `«${grupo.criterio}»` : 'Vuelve a un criterio que ya dio',
      dice: CALLA,
      hace: `«${grupo.criterio}: ${enumerarAnimales(dichos)}.»`,
      anota,
      razones: [
        grupo.repite === null
          ? { texto: 'El criterio, con sus palabras, y cada animal.', regla: 'semanticas.registro' }
          : {
              texto: 'Se anota aparte, tal como lo dice. Si se junta con otro, se decide al calificar.',
              regla: 'semanticas.registro',
            },
      ],
      decision: decidirRegistro(caso, lugar),
    })
    if (pausa.tras !== lugar) return
    guion.poner({ mesa: LAMINA_3_QUIETA, segundo: pausa.segundo })
    guion.paso({
      donde: 'Aplicación',
      titulo: 'Se queda en silencio',
      dice: literal('semanticas.pregunta'),
      hace: 'Mira la lámina sin decir nada.',
      razones: [
        { texto: 'Queda tiempo y no genera más: toca preguntar.', regla: 'semanticas.pregunta' },
        { texto: 'Cuánto esperar antes de hacerlo no está escrito.', silencio: 'semanticas.insistir' },
      ],
      decision: decidirSiPregunta(caso),
    })
  })

  if (seRinde) {
    guion.poner({ mesa: { ...LAMINA_3_QUIETA, aparte: seRinde.dice }, segundo: seRinde.segundo })
    guion.paso({
      donde: 'Aplicación',
      titulo: 'Se da por terminado antes de tiempo',
      dice: literal('semanticas.pregunta'),
      hace: `«${seRinde.dice}.»`.replace('?.»', '?»'),
      razones: [
        { texto: 'Se vuelve a preguntar y se espera a que se cumplan.', regla: 'semanticas.limite' },
        { texto: 'Cuántas veces se insiste, no lo dice.', silencio: 'semanticas.insistir' },
      ],
      decision: decidirSiTermina(persona, seRinde.dice),
    })
    guion.poner({ mesa: LAMINA_3_QUIETA, segundo: LIMITE_DE_SEMANTICAS })
    guion.paso({
      donde: 'Final',
      titulo: 'Se cumplen los cinco minutos',
      dice: conTusPalabras('Se terminó el tiempo. Muchas gracias.'),
      hace: 'No encontró más grupos.',
      razones: [
        {
          texto: 'La consigna promete avisar: «yo le indicaré cuando termine su tiempo».',
          regla: 'semanticas.limite',
        },
      ],
      empieza: 'evaluador',
    })
  }

  guion.poner({ mesa: null, segundo: null })
  grupos.forEach((grupo, i) => {
    guion.poner({ hoja: cambiarGrupo(guion.escena().hoja, i, calificarGrupo(grupo)) })
    guion.paso({
      donde: `Calificación. Grupo ${i + 1}`,
      empieza: 'evaluador',
      ...calificarPasoAPaso(caso, i + 1),
    })
  })

  const totales = totalesDeSemanticas(guion.escena().hoja)
  const porTipo = totales.slice(0, -3)
  const { hoja } = guion.escena()
  guion.poner({
    hoja: {
      ...hoja,
      totales: Object.fromEntries(porTipo.map(({ clave, valor }) => [clave, valor])),
    },
  })
  // Se pregunta la cuenta que más enseña: la que tiene un grupo que juntar o que descartar.
  const conTrampa =
    porTipo.find(({ clave, trampas = [] }) => !clave.startsWith('promedio') && trampas.length > 0) ??
    porTipo.filter(({ clave }) => clave.startsWith('promedio')).sort((a, b) => (b.valor % 1) - (a.valor % 1))[0]!
  guion.paso({
    donde: 'Calificación',
    titulo: 'Por tipo',
    anota: porTipo
      .map(({ rotulo, valor }) => `${rotulo}: ${escribirNumero(valor)}.`)
      .join(' '),
    razones: porTipo
      .filter(({ clave }) => clave.startsWith('promedio'))
      .map(({ rotulo, porque, regla }) => ({
        texto: `${conMayuscula(rotulo.replace('Promedio de animales, ', ''))}: ${porque}`,
        regla,
      })),
    empieza: 'evaluador',
    decision: pedirCifra(
      conTrampa.regla,
      `¿Cuánto escribes en «${conTrampa.rotulo}»?`,
      conTrampa.valor,
      conTrampa.porque,
      conTrampa.trampas,
    ),
  })
  contarTotales(guion, totales.slice(-3))

  const suyos = guion.escena().hoja.totales
  const promedio = suyos.promedio!
  const redondo = redondear(promedio, null)
  pasarAlResumen(guion, persona, puntuacionesDe(persona, RESUMEN_DE_SEMANTICAS, suyos), {
    razones: [
      redondo === null
        ? {
            texto: `${escribirNumero(promedio)}: ${explicarRedondeo(promedio)}`,
            silencio: 'semanticas.medio',
          }
        : {
            texto: `${escribirNumero(promedio)} se anota ${redondo}. ${explicarRedondeo(promedio)}`,
            regla: 'semanticas.redondeo',
          },
      ...(edad <= DE_LA_INFANCIA
        ? [
            {
              texto: 'A los 6 y 7 años, el número de abstractas no entra en el área prefrontal anterior.',
              regla: 'semanticas.edad',
            } as const,
          ]
        : []),
    ],
    decision: [
      ...(edad <= DE_LA_INFANCIA ? [decidirAbstractas(persona)] : []),
      decidirRedondeo(
        'semanticas.redondeo',
        promedio,
        `El promedio total es ${escribirNumero(promedio)}. ¿Qué pasas a la hoja de resumen?`,
      ),
    ],
  })
  return guion.pasos
}

