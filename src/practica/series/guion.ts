import { SERIES, serieImpresa, type Serie } from '../../motor'
import { conMayuscula, enumerar } from '../../ui/textos'
import { contarTotales, pasarAlResumen, pasarASegundos } from '../cierre'
import { puntuacionesDe } from '../codigos'
import {
  abrirGuion,
  conTusPalabras,
  literal,
  no,
  NO_LO_INDICA,
  preguntar,
  si,
  type Guion,
} from '../guion'
import type { Total } from '../reto'
import type { Decision, Razon } from '../tipos'
import { SILENCIO, type MesaDeVoz } from '../voz'
import {
  calificarTarea,
  duracionDe,
  escribirCuenta,
  LIMITE_DE_SERIE,
  numerosDe,
  reglaDe,
  respuestasDe,
  TAREAS,
  type CasoDeSerie,
  type Respuesta,
  type Suceso,
  type TareaDeSerie,
} from './casos'
import {
  anotadasEn,
  HOJA_DE_SERIE,
  resumenDeSerie,
  totalesDeSerie,
  type HojaDeSerie,
} from './hoja'

type GuionDeSerie = Guion<MesaDeVoz, HojaDeSerie>

/** Las respuestas que van sin tropiezos se cuentan por tandas, para no hacer un paso de cada una. */
const POR_TANDA = 5

/** Seis se reparten en tres y tres, no en cinco y una. */
function enTandas<T>(lista: readonly T[]): T[][] {
  const cuantas = Math.ceil(lista.length / POR_TANDA)
  return Array.from({ length: cuantas }, (_, i) =>
    lista.slice(Math.round((i * lista.length) / cuantas), Math.round(((i + 1) * lista.length) / cuantas)),
  )
}

const EN_LETRA: Record<Serie, string> = { resta40: 'cuarenta', resta100: 'cien', suma: 'uno' }

export const abrirGuionDeSerie = (tachadas: readonly Serie[] = []): GuionDeSerie =>
  abrirGuion<MesaDeVoz, HojaDeSerie>({
    mesa: null,
    hoja: { ...HOJA_DE_SERIE, tachadas },
    segundo: null,
  })

export const decidirDedos = (serie: Serie): Decision =>
  preguntar(
    reglaDe(serie, 'dedos'),
    'Está contando con los dedos. ¿Qué haces?',
    si(
      'Pedirle que lo haga mentalmente, sin detener el reloj',
      'El manual pide que la cuenta sea mental y que evites que use los dedos.',
    ),
    no('Nada: lo que importa es la respuesta', 'El manual pide expresamente evitarlo.'),
    no('Suspender la tarea', 'Pide evitar los dedos, no terminar la prueba.'),
  )

const decidirPartida = (serie: Serie): Decision => {
  const { inicio } = SERIES[serie]
  const [primera] = serieImpresa(serie)
  return preguntar(
    reglaDe(serie, 'inicio'),
    `Empieza diciendo «${EN_LETRA[serie]}». ¿Qué anotas?`,
    si('Nada', `El ${inicio} es el punto de partida, no una respuesta.`),
    no(
      `${inicio}, en la primera casilla`,
      `La primera casilla es la del ${primera}. Correrías todas las respuestas un lugar.`,
    ),
    no('Una X: todavía no ha hecho la cuenta', 'No es ni un acierto ni un error.'),
  )
}

const decidirPrimera = (serie: Serie, numero: number): Decision =>
  preguntar(
    reglaDe(serie, 'registro'),
    `Dice ${numero}, justo el número impreso. ¿Qué haces?`,
    si(`Escribir ${numero} en su casilla`, 'El manual pide anotar cada respuesta.'),
    no(
      'Nada: ya está impreso',
      'Una casilla vacía no distingue una respuesta correcta de una que no dio.',
    ),
    no('Esperar al final y anotarlas juntas', 'Con el reloj en marcha, se te escaparía alguna.'),
  )

const decidirError = (serie: Serie, dicha: number, impreso: number): Decision =>
  preguntar(
    reglaDe(serie, 'registro'),
    `Dice ${dicha}. En esa casilla está impreso ${impreso}. ¿Qué anotas?`,
    si(`${dicha}, tal como lo dijo`, 'Con ese número se califica la respuesta siguiente.'),
    no(
      'Una X, sin el número',
      'Después no sabrías de qué número partió, y no podrías calificar la siguiente.',
    ),
    no(`${impreso}, que es lo correcto`, 'Se anota lo que dijo, no lo que debía decir.'),
  )

const decidirTrasElError = (serie: Serie, previa: number, dicha: number, impreso: number): Decision =>
  preguntar(
    reglaDe(serie, 'anterior'),
    `Ahora dice ${dicha}. En esa casilla está impreso ${impreso}. ¿Cómo contará?`,
    si('Como acierto', `${escribirCuenta(serie, previa)} son ${dicha}: salió bien de la anterior.`),
    no('Como error: no es el número impreso', 'Se compara con su respuesta anterior, no con la hoja.'),
    no(
      'Como error: viene de un número equivocado',
      `Ese error ya se cuenta en el ${previa}. No se cobra dos veces.`,
    ),
  )

const decidirCorreccion = (serie: Serie, antes: number, numero: number): Decision =>
  preguntar(
    reglaDe(serie, 'registro'),
    `Dice «${antes}… no, ${numero}». ¿Dice el manual cuál se anota?`,
    si(NO_LO_INDICA, 'Pide anotar «cada respuesta», sin hablar de correcciones. Aquí, la última.'),
    no('Sí: la primera', `No lo dice. Además, la cuenta siguiente saldrá del ${numero}.`),
    no('Sí: la corrección cuenta como error', 'Lo dice de Stroop, no de esta subprueba.'),
  )

const decidirPregunta = (serie: Serie): Decision =>
  preguntar(
    reglaDe(serie, 'dedos'),
    'Pregunta en cuánto iba. ¿Dice el manual qué responder?',
    si(
      NO_LO_INDICA,
      'Solo pide evitar cualquier apoyo externo. Aquí se le dice que siga desde el que recuerde.',
    ),
    no('Sí: se le dice su última respuesta', 'No lo dice, y retener ese número es parte de la tarea.'),
    no('Sí: tiene que empezar otra vez', 'No lo dice, y el límite de cinco minutos sigue corriendo.'),
  )

const decidirRepeticion = (serie: Serie, numero: number): Decision =>
  preguntar(
    reglaDe(serie, 'registro'),
    `Repite el ${numero} en voz alta antes de seguir. ¿Dice el manual si se anota otra vez?`,
    si(NO_LO_INDICA, 'Aquí no se anota: se apoya en el último número, no da uno nuevo.'),
    no('Sí: se anota cada número que dice', 'Pide anotar cada respuesta, y no aclara si esto lo es.'),
    no('Sí: cuenta como error', 'Tampoco lo dice.'),
  )

export const decidirSuspender = (serie: Serie, ultimo: number): Decision =>
  preguntar(
    reglaDe(serie, 'limite'),
    `Van cinco minutos y va por el ${ultimo}. ¿Qué haces?`,
    si('Suspender la tarea', 'El máximo son cinco minutos por tarea.'),
    no('Dejarla terminar: le falta poco', 'El límite es el mismo aunque falte una sola respuesta.'),
    no(
      'Suspenderla y anular los aciertos',
      'Las respuestas que ya dio se califican. El manual no pide anular nada.',
    ),
  )

const decidirTiempoSuspendido = (serie: Serie): Decision =>
  preguntar(
    reglaDe(serie, 'tiempo'),
    '¿Dice el manual qué tiempo se escribe cuando la suspendes?',
    si(NO_LO_INDICA, 'Aquí se escriben 300, los cinco minutos completos.'),
    no('Sí: se deja en blanco', 'No lo dice. Sin tiempo no habría código, y el área quedaría incompleta.'),
    no('Sí: el de su última respuesta', 'No lo dice: solo define el tiempo hasta concluir la tarea.'),
  )

/** Se salió de la serie: nunca dirá el último número impreso. */
export const decidirCuandoParar = (serie: Serie, ultimo: number, impreso: number): Decision =>
  preguntar(
    reglaDe(serie, 'limite'),
    `Dice ${ultimo} y ya llenó todas las casillas, sin pasar por el ${impreso}. ¿Dice el manual cuándo se detiene en este caso?`,
    si(NO_LO_INDICA, 'Solo prevé que llegue al número mínimo. Aquí se para al llenar las casillas.'),
    no('Sí: en el primer error', 'No lo dice, y le quitarías los aciertos que vinieron después.'),
    no('Sí: a los cinco minutos', 'Ese es el máximo. Ya no le queda nada que restar.'),
  )

/** Lo que cambia entre la resta y la suma: cómo se termina. */
export interface Final {
  /** Respuestas que necesitan su propio paso. */
  aparte?: (indice: number, numero: number) => boolean
  /** El paso de una de esas respuestas, si no es un error ni sigue a uno. */
  contarAparte?: (guion: GuionDeSerie, tarea: TareaDeSerie, indice: number) => void
  terminar: (guion: GuionDeSerie, tarea: TareaDeSerie) => void
}

const oir = (...dice: string[]): MesaDeVoz => ({ ...SILENCIO, dice })

function anotar(guion: GuionDeSerie, serie: Serie, numeros: readonly number[]): void {
  const { hoja } = guion.escena()
  const suyas = [...(hoja.anotadas[serie] ?? []), ...numeros]
  guion.poner({ hoja: { ...hoja, anotadas: { ...hoja.anotadas, [serie]: suyas } } })
}

/** Una tarea entera: la consigna, las respuestas de cinco en cinco, y cada tropiezo por separado. */
export function aplicarTarea(
  guion: GuionDeSerie,
  tarea: TareaDeSerie,
  { decisiones, razones, final }: {
    /** Lo que se decide antes de decir la consigna. */
    decisiones: readonly Decision[]
    razones: readonly Razon[]
    final: Final
  },
): void {
  const { serie, sucesos } = tarea
  const { donde, cambia } = TAREAS[serie]
  const impresos = serieImpresa(serie)
  const { respuestas } = calificarTarea(tarea)
  const todas = respuestasDe(tarea)

  guion.poner({
    mesa: SILENCIO,
    segundo: 0,
    hoja: { ...guion.escena().hoja, abierta: serie },
  })
  guion.paso({
    donde,
    titulo: 'La consigna, y el reloj',
    dice: literal(serie === 'suma' ? 'suma.consigna' : 'resta.consigna'),
    hace: 'Escucha.',
    razones,
    empieza: 'evaluador',
    decision: decisiones,
  })

  let seguidas: Respuesta[] = []
  let primera = true
  const repetidas = new Set<Suceso['tipo']>()

  function contarTanda(tanda: readonly Respuesta[]) {
    const numeros = tanda.map(({ numero }) => numero)
    const desde = todas.indexOf(tanda[0]!)
    const comoLaHoja = numeros.every((numero, i) => numero === impresos[desde + i])
    const esLaPrimeraTarea = Object.keys(guion.escena().hoja.anotadas).length === 0
    anotar(guion, serie, numeros)
    guion.poner({ mesa: oir(...numeros.map(String)), segundo: tanda.at(-1)!.segundo })
    const razon: Razon = primera
      ? {
          texto: 'Se escribe cada respuesta, aunque sea la que ya está impresa.',
          regla: reglaDe(serie, 'registro'),
        }
      : {
          texto: comoLaHoja
            ? `${numeros.length === 1 ? conMayuscula(cambia) : `Cada una ${cambia}`} desde la anterior.`
            : `Cada una ${cambia} desde la anterior. Que no coincidan con las impresas no importa.`,
          regla: reglaDe(serie, 'anterior'),
        }
    guion.paso({
      donde,
      titulo: primera ? 'Las primeras respuestas' : 'Sigue sin tropiezos',
      hace: `Dice: ${enumerar(numeros.map(String))}.`,
      anota: numeros.length === 1 ? `${numeros[0]}, en su casilla.` : 'Cada número, en su casilla.',
      razones: [razon],
      decision: primera && esLaPrimeraTarea ? decidirPrimera(serie, numeros[0]!) : undefined,
    })
    primera = false
  }

  function soltar() {
    enTandas(seguidas).forEach(contarTanda)
    seguidas = []
  }

  for (const suceso of sucesos) {
    const { segundo } = suceso
    const indice = suceso.tipo === 'respuesta' ? todas.indexOf(suceso) : -1
    const calificada = respuestas[indice]
    const previa = respuestas[indice - 1]
    const trasElError = previa !== undefined && !previa.esAcierto
    if (
      suceso.tipo === 'respuesta' &&
      calificada!.esAcierto &&
      !trasElError &&
      suceso.antes === null &&
      !final.aparte?.(indice, suceso.numero)
    ) {
      seguidas.push(suceso)
      continue
    }
    soltar()
    guion.poner({ segundo })
    const esLaPrimeraVez = !repetidas.has(suceso.tipo)
    repetidas.add(suceso.tipo)
    switch (suceso.tipo) {
      case 'partida':
        guion.poner({ mesa: oir(`${suceso.numero}`) })
        guion.paso({
          donde,
          titulo: 'Empieza por el número de partida',
          hace: `Dice: ${suceso.numero}.`,
          anota: 'Nada.',
          razones: [
            {
              texto: `El ${suceso.numero} no es una respuesta. La primera será ${impresos[0]}.`,
              regla: reglaDe(serie, 'inicio'),
            },
          ],
          decision: decidirPartida(serie),
        })
        break
      case 'dedos':
        guion.poner({ mesa: { ...SILENCIO, hace: 'Cuenta con los dedos.' } })
        guion.paso({
          donde,
          titulo: 'Cuenta con los dedos',
          dice: conTusPalabras('Hágalo mentalmente, sin los dedos, por favor.'),
          hace: 'Lleva la cuenta con los dedos.',
          anota: 'En observaciones: «Usa los dedos». El reloj sigue.',
          razones: [
            { texto: 'La cuenta tiene que ser mental.', regla: reglaDe(serie, 'dedos') },
            {
              texto: 'No dice con qué palabras, ni qué hacer con esas respuestas. Aquí se anotan igual.',
              silencio: 'resta.dedos',
            },
          ],
          decision: decidirDedos(serie),
        })
        break
      case 'pregunta': {
        const ultima = guion.escena().hoja.anotadas[serie]?.at(-1)
        guion.poner({ mesa: { ...SILENCIO, aparte: '¿En cuánto iba?' } })
        guion.paso({
          donde,
          titulo: 'Pierde la cuenta',
          dice: conTusPalabras('Siga desde el que recuerde.'),
          hace: 'Se detiene y pregunta: «¿En cuánto iba?»',
          anota: `En observaciones: «Pierde la cuenta después del ${ultima}». El reloj sigue.`,
          razones: [
            {
              texto: 'No dice qué responder. Darle el número sería recordar por la persona.',
              silencio: 'resta.pregunta',
            },
          ],
          decision: decidirPregunta(serie),
        })
        break
      }
      case 'repite':
        guion.poner({ mesa: oir(`${suceso.numero}`) })
        guion.paso({
          donde,
          titulo: esLaPrimeraVez ? 'Repite el último número' : 'Vuelve a repetir',
          hace: `Dice otra vez: ${suceso.numero}. No espera, sigue pensando.`,
          anota: `Nada: el ${suceso.numero} ya está.`,
          razones: [
            {
              texto: 'No dice qué hacer. Aquí se toma como un apoyo, no como una respuesta.',
              silencio: 'suma.repite',
            },
          ],
          decision: esLaPrimeraVez ? decidirRepeticion(serie, suceso.numero) : undefined,
        })
        break
      case 'respuesta': {
        const { numero, antes } = suceso
        const impreso = impresos[indice]!
        anotar(guion, serie, [numero])
        if (!calificada!.esAcierto) {
          const desde = previa?.dicha ?? SERIES[serie].inicio
          guion.poner({ mesa: oir(`${numero}`) })
          guion.paso({
            donde,
            titulo: 'Se equivoca',
            hace: `Dice: ${numero}.`,
            anota: `${numero}, aunque el impreso sea ${impreso}.`,
            razones: [
              {
                texto: `${escribirCuenta(serie, desde)} son ${calificada!.esperada}. Se anota lo que dijo.`,
                regla: reglaDe(serie, 'registro'),
              },
            ],
            decision: decidirError(serie, numero, impreso),
          })
        } else if (trasElError) {
          guion.poner({ mesa: oir(`${numero}`) })
          guion.paso({
            donde,
            titulo: 'Sigue bien, desde su número',
            hace: `Dice: ${numero}.`,
            anota: `${numero}, en su casilla.`,
            razones: [
              {
                texto: `${escribirCuenta(serie, previa.dicha)} son ${numero}: es un acierto, aunque el impreso sea ${impreso}.`,
                regla: reglaDe(serie, 'anterior'),
              },
            ],
            decision: decidirTrasElError(serie, previa.dicha, numero, impreso),
          })
        } else if (antes !== null) {
          guion.poner({ mesa: oir(`${antes}…`, `no, ${numero}`) })
          guion.paso({
            donde,
            titulo: 'Se corrige',
            hace: `Dice: «${antes}… no, ${numero}».`,
            anota: `${numero}, y el ${antes} tachado al lado.`,
            razones: [
              {
                texto: 'No dice cuál anotar. Aquí, el que da por bueno: de él sale la cuenta siguiente.',
                silencio: 'resta.se-corrige',
              },
            ],
            decision: decidirCorreccion(serie, antes, numero),
          })
        } else {
          guion.poner({ mesa: oir(`${numero}`) })
          final.contarAparte?.(guion, tarea, indice)
        }
      }
    }
  }
  soltar()
  final.terminar(guion, tarea)
}

/** El final de una tarea que se suspende a los cinco minutos. */
export function suspenderTarea(guion: GuionDeSerie, tarea: TareaDeSerie): void {
  const { serie } = tarea
  const ultimo = numerosDe(tarea).at(-1)!
  const { hoja } = guion.escena()
  guion.poner({
    mesa: SILENCIO,
    segundo: LIMITE_DE_SERIE,
    hoja: { ...hoja, totales: { ...hoja.totales, [`${serie}-tiempo`]: LIMITE_DE_SERIE } },
  })
  guion.paso({
    donde: TAREAS[serie].donde,
    titulo: 'Se cumplen los cinco minutos',
    dice: conTusPalabras('Vamos a dejarlo aquí. Gracias.'),
    hace: `Iba por el ${ultimo}.`,
    anota: `${LIMITE_DE_SERIE} en «Tiempo», y al lado «suspendida en ${ultimo}».`,
    razones: [
      { texto: 'Cinco minutos es el máximo de cada tarea.', regla: reglaDe(serie, 'limite') },
      {
        texto: 'No dice qué tiempo escribir. Aquí, los cinco minutos completos.',
        silencio: 'resta.suspendida',
      },
    ],
    decision: [decidirSuspender(serie, ultimo), decidirTiempoSuspendido(serie)],
  })
}

/** Escribe el tiempo en la hoja y da la cuenta que hay que hacer para pasarlo a segundos. */
export function tomarElTiempo(guion: GuionDeSerie, tarea: TareaDeSerie): Decision[] {
  const { serie } = tarea
  const segundos = duracionDe(tarea)
  const { hoja } = guion.escena()
  guion.poner({
    segundo: segundos,
    hoja: { ...hoja, totales: { ...hoja.totales, [`${serie}-tiempo`]: segundos } },
  })
  return segundos < 60 ? [] : [pasarASegundos(reglaDe(serie, 'tiempo'), segundos)]
}

const COMO_SE_REVISA: Razon = {
  texto:
    'Debajo de cada número, cuánto cambió desde el anterior. Diagonal, acierto; X, error. Es una ayuda de la aplicación: el protocolo no la trae.',
  nota: true,
}

/** Los totales de cada tarea, con su revisión a la vista, y los códigos. */
export function calificarCaso(guion: GuionDeSerie, { persona, tareas }: CasoDeSerie): void {
  guion.poner({ mesa: null, segundo: null, hoja: { ...guion.escena().hoja, abierta: null } })
  const enCero = tareas.flatMap(({ serie }) => {
    const { hoja } = guion.escena()
    guion.poner({ hoja: { ...hoja, revisadas: [...(hoja.revisadas ?? []), serie] } })
    const [aciertos, errores] = totalesDeSerie(serie, anotadasEn(hoja, serie)) as [Total, Total]
    const conSuNota = {
      ...aciertos,
      razones: hoja.revisadas ? [] : [COMO_SE_REVISA],
    }
    contarTotales(guion, errores.valor > 0 ? [conSuNota, errores] : [conSuNota])
    return errores.valor > 0 ? [] : [errores]
  })
  contarTotales(guion, enCero)
  const resumen = tareas.flatMap(({ serie }) => resumenDeSerie(serie))
  pasarAlResumen(guion, persona, puntuacionesDe(persona, resumen, guion.escena().hoja.totales))
}
