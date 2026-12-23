import { describe, expect, it } from 'vitest'
import type { IdRegla } from '../src/contenido/reglas'
import type { IdSubprueba } from '../src/contenido/tipos'
import {
  calificarSenalamiento,
  calificarVisoespacial,
  clasificarFluidez,
  COLUMNAS_STROOP,
  esColumnaDeColor,
  FILAS_STROOP,
  MAXIMO_STROOP,
  palabrasStroop,
  REFRANES,
} from '../src/motor'
import { PRACTICAS } from '../src/practica'
import { CASOS_DE_CARTAS } from '../src/practica/cartas/casos'
import { CASOS_DE_FLUIDEZ, palabrasDe } from '../src/practica/fluidez/casos'
import { CASOS_DE_HANOI, clavesDe } from '../src/practica/hanoi/casos'
import { CASOS_DE_JUEGO, jugadasDe } from '../src/practica/juego/casos'
import { CASOS_DE_LABERINTOS, cuentaElCallejon } from '../src/practica/laberintos/casos'
import { CASOS_DE_METAMEMORIA, leerEnsayos } from '../src/practica/metamemoria/casos'
import { CASOS_DE_ORDENAMIENTO, leerEnsayo } from '../src/practica/ordenamiento/casos'
import { CASOS_DE_REFRANES, elegidaEn } from '../src/practica/refranes/casos'
import { CASOS_DE_RESTA } from '../src/practica/resta/casos'
import { CASOS_DE_SEMANTICAS } from '../src/practica/semanticas/casos'
import { CASOS_DE_SENALAMIENTO, figurasDe } from '../src/practica/senalamiento/casos'
import { calificarTarea } from '../src/practica/series/casos'
import { CASOS_DE_STROOP_A } from '../src/practica/stroop-a/casos'
import { CASOS_DE_STROOP_B } from '../src/practica/stroop-b/casos'
import { dichoEn, indiceDe, marcaEn } from '../src/practica/stroop/casos'
import { CASOS_DE_SUMA } from '../src/practica/suma/casos'
import { CASOS_DE_VISOESPACIAL } from '../src/practica/visoespacial/casos'

/** Si algún caso de la subprueba enseña esa regla en alguno de sus pasos. */
const seEnsena = (subprueba: IdSubprueba, regla: IdRegla) => {
  const { casos, guion } = PRACTICAS[subprueba]
  return casos.some(({ id }) =>
    guion(id).some(({ razones }) => razones.some((una) => 'regla' in una && una.regla === regla)),
  )
}

const INDICES = Array.from({ length: MAXIMO_STROOP }, (_, i) => i)
const [COLUMNAS, FILAS] = [COLUMNAS_STROOP, FILAS_STROOP].map((cuantas) =>
  Array.from({ length: cuantas }, (_, i) => i + 1),
) as [number[], number[]]

/**
 * La tabla de la sección 6 de la especificación: «como mínimo deben aparecer estas situaciones».
 * Se buscan en lo que hace la persona, no en lo que el caso anuncia.
 */
const OBLIGATORIAS: Record<IdSubprueba, Record<string, () => boolean>> = {
  laberintos: {
    'entra a un camino sin salida, y solo cuenta si pasa de la mitad': () => {
      const cuentan = CASOS_DE_LABERINTOS.flatMap(({ recorridos }) =>
        recorridos.flatMap((uno) =>
          uno.momentos.flatMap(({ callejon }) => (callejon ? [cuentaElCallejon(uno, callejon)] : [])),
        ),
      )
      return cuentan.includes(true) && cuentan.includes(false)
    },
    'no completa un laberinto en el tiempo límite': () =>
      CASOS_DE_LABERINTOS.some(({ recorridos }) => recorridos.some(({ segundos }) => segundos === null)),
  },
  senalamiento: {
    'señala una figura contigua antes y después del señalamiento 12, y repite una': () =>
      CASOS_DE_SENALAMIENTO.some((caso) => {
        const { senalamientos, perseveraciones } = calificarSenalamiento(figurasDe(caso))
        const juntas = senalamientos.filter(({ juntoALaAnterior }) => juntoALaAnterior)
        return (
          perseveraciones > 0 &&
          juntas.some(({ orden, tipo }) => orden <= 12 && tipo === 'contigua') &&
          juntas.some(({ orden, tipo }) => orden > 12 && tipo === 'acierto')
        )
      }),
  },
  ordenamiento: {
    'una intrusión que se repite en el ensayo siguiente pasa a ser perseveración': () =>
      CASOS_DE_ORDENAMIENTO.some((caso) => {
        const ensayos = caso.ensayos.map((_, i) => leerEnsayo(caso, i))
        return ensayos.some(({ lista, palabras }, i) => {
          const siguiente = ensayos[i + 1]
          return (
            siguiente?.lista === lista &&
            palabras.some(
              ({ palabra, tipo }) =>
                tipo === 'intrusión' &&
                siguiente.palabras.some(
                  (otra) => otra.palabra === palabra && otra.tipo === 'perseveración',
                ),
            )
          )
        })
      }),
    'no logra la lista en cinco ensayos': () =>
      CASOS_DE_ORDENAMIENTO.some((caso) =>
        caso.ensayos.some((_, i) => {
          const { ensayo, lograda } = leerEnsayo(caso, i)
          return ensayo === 5 && !lograda
        }),
      ),
  },
  resta: {
    'se equivoca una vez y sigue restando bien desde el número equivocado': () =>
      CASOS_DE_RESTA.some(({ tareas }) =>
        tareas.some((tarea) => {
          const { respuestas, errores } = calificarTarea(tarea)
          return errores === 1 && respuestas.at(-1)!.esAcierto
        }),
      ),
  },
  suma: {
    'dice «uno» al comenzar, y no se registra': () =>
      CASOS_DE_SUMA.some(({ tareas }) =>
        tareas.some(
          (tarea) =>
            tarea.sucesos.some((uno) => uno.tipo === 'partida' && uno.numero === 1) &&
            calificarTarea(tarea).respuestas[0]!.dicha === 6,
        ),
      ),
    'intenta contar con los dedos': () =>
      CASOS_DE_SUMA.some(({ tareas }) =>
        tareas.some(({ sucesos }) => sucesos.some(({ tipo }) => tipo === 'dedos')),
      ),
  },
  cartas: {
    'una carta coincide con dos criterios': () =>
      CASOS_DE_CARTAS.some(({ jugadas }) => jugadas.some(({ letras }) => letras.length === 2)),
    'llega a 10 aciertos no seguidos': () =>
      CASOS_DE_CARTAS.some(({ jugadas }) =>
        jugadas.some(
          ({ acierto, numero }) =>
            acierto === 10 &&
            jugadas.slice(numero - 10, numero).some(({ acierto: suyo }) => suyo === null),
        ),
      ),
    'perseveración frente a perseveración diferida, en la misma persona': () =>
      CASOS_DE_CARTAS.some(({ jugadas }) => {
        const clases = jugadas.flatMap((una) => una.clases.map(({ clase }) => clase))
        return clases.includes('perseveracion') && clases.includes('diferida')
      }),
  },
  semanticas: {
    'repite una categoría con otros animales': () =>
      CASOS_DE_SEMANTICAS.some(({ grupos }) =>
        grupos.some(({ repite, animales }) => {
          const antes = repite === null ? null : grupos[repite]!.animales.map(({ nombre }) => nombre)
          return antes !== null && animales.some(({ nombre }) => !antes.includes(nombre))
        }),
      ),
    'forma un grupo de un solo animal': () =>
      CASOS_DE_SEMANTICAS.some(({ grupos }) => grupos.some(({ animales }) => animales.length === 1)),
  },
  'stroop-a': {
    'dice «ro-verde» y se corrige: cuenta como error': () =>
      CASOS_DE_STROOP_A.some((caso) =>
        INDICES.some((i) => dichoEn(caso, i) === 'ro-verde' && marcaEn(caso, i) === 'error'),
      ),
  },
  fluidez: {
    'dice un sustantivo y repite un verbo': () =>
      CASOS_DE_FLUIDEZ.some((caso) => {
        const clases = clasificarFluidez(palabrasDe(caso), caso.persona.edad)
        return clases.includes('intrusión') && clases.includes('perseveración')
      }),
    'con 7 años dice «hacer la tarea», y vale': () =>
      CASOS_DE_FLUIDEZ.some((caso) => {
        const palabras = palabrasDe(caso)
        const cual = palabras.findIndex(({ dicha }) => dicha === 'hacer la tarea')
        const { edad } = caso.persona
        return edad === 7 && clasificarFluidez(palabras, edad)[cual] === 'acierto'
      }),
  },
  juego: {
    'el montaje de los bloques y el orden de los castigos': () =>
      seEnsena('juego', 'juego.montaje') && seEnsena('juego', 'juego.secuencia'),
    'sale un 0': () =>
      CASOS_DE_JUEGO.some((caso) => jugadasDe(caso).some(({ castigo }) => castigo === 0)),
    'las preguntas finales': () => seEnsena('juego', 'juego.preguntas'),
  },
  refranes: {
    'elige la opción cercana': () =>
      CASOS_DE_REFRANES.some(({ respuestas }) =>
        respuestas.some((una, i) => elegidaEn(una) !== null && elegidaEn(una) === REFRANES[i]!.cercana),
      ),
    'elige una de las dos correctas del refrán 5': () => {
      const { correctas } = REFRANES[4]!
      return (
        correctas.length === 2 &&
        CASOS_DE_REFRANES.some(({ respuestas }) => correctas.includes(elegidaEn(respuestas[4]!)!))
      )
    },
  },
  hanoi: {
    'mueve dos discos a la vez': () =>
      CASOS_DE_HANOI.some((caso) => caso.tareas.some((tarea) => clavesDe(caso, tarea).tipo1 > 0)),
    'pone uno grande sobre uno pequeño': () =>
      CASOS_DE_HANOI.some((caso) => caso.tareas.some((tarea) => clavesDe(caso, tarea).tipo2 > 0)),
  },
  metamemoria: {
    'predice de más y de menos': () =>
      CASOS_DE_METAMEMORIA.some((caso) => {
        const signos = leerEnsayos(caso).map(({ diferencia }) => Math.sign(diferencia))
        return signos.includes(1) && signos.includes(-1)
      }),
    'recuerda las nueve antes del quinto ensayo, y se continúa': () =>
      CASOS_DE_METAMEMORIA.some((caso) => {
        const ensayos = leerEnsayos(caso)
        return (
          ensayos.length === 5 &&
          ensayos.some(({ numero, recordadas }) => numero < 5 && recordadas === 9)
        )
      }),
  },
  visoespacial: {
    'falla el primer ensayo y acierta el segundo': () =>
      CASOS_DE_VISOESPACIAL.some(({ ensayos }) =>
        calificarVisoespacial(ensayos).ensayos.some(
          ({ nivel, correcto }, i, todos) =>
            correcto && todos[i - 1]?.nivel === nivel && !todos[i - 1]!.correcto,
        ),
      ),
    'falla los dos, y se termina': () =>
      CASOS_DE_VISOESPACIAL.some(({ ensayos }) => {
        const [penultimo, ultimo] = calificarVisoespacial(ensayos).ensayos.slice(-2)
        return penultimo!.nivel === ultimo!.nivel && !penultimo!.correcto && !ultimo!.correcto
      }),
  },
  'stroop-b': {
    'sigue leyendo en una columna donde se indicó «color»': () =>
      CASOS_DE_STROOP_B.some((caso) =>
        COLUMNAS.filter(esColumnaDeColor).some((columna) =>
          FILAS.every((fila) => {
            const i = indiceDe(columna, fila)
            return dichoEn(caso, i) === palabrasStroop('B')[i]!.palabra
          }),
        ),
      ),
  },
}

describe('las situaciones obligatorias están en los casos', () => {
  const todas = Object.entries(OBLIGATORIAS).flatMap(([subprueba, situaciones]) =>
    Object.entries(situaciones).map(([situacion, aparece]) => ({ subprueba, situacion, aparece })),
  )
  it.each(todas)('$subprueba: $situacion', ({ aparece }) => {
    expect(aparece()).toBe(true)
  })
})
