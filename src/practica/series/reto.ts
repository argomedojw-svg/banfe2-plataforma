import { SERIES, type Serie } from '../../motor'
import { cotejarSecuencia } from '../ensayos'
import type { Acto, Consigna, Momento, Reto } from '../reto'
import { SILENCIO, type MesaDeVoz } from '../voz'
import {
  duracionDe,
  LIMITE_DE_SERIE,
  numerosDe,
  reglaDe,
  TAREAS,
  type CasoDeSerie,
  type TareaDeSerie,
} from './casos'
import { anotadasEn, totalesDeSerie, type HojaDeSerie } from './hoja'

/** Lo que se oye o se ve en un segundo dado. */
interface Oido extends Pick<MesaDeVoz, 'aparte' | 'hace'> {
  segundo: number
  dice?: string
}

const ENTRE_LAS_DOS = 2
/** Quien no oye «pare» sigue contando este rato. */
const SEGUIRIA = 40

function oirTarea(tarea: TareaDeSerie): Oido[] {
  const { serie, sucesos } = tarea
  const oidos = sucesos.flatMap((suceso): Oido[] => {
    const { segundo } = suceso
    switch (suceso.tipo) {
      case 'dedos':
        return [{ segundo, aparte: null, hace: 'Cuenta con los dedos.' }]
      case 'pregunta':
        return [{ segundo, aparte: '¿En cuánto iba?' }]
      case 'respuesta':
        return suceso.antes === null
          ? [{ segundo, aparte: null, dice: `${suceso.numero}` }]
          : [
              { segundo, aparte: null, dice: `${suceso.antes}…` },
              { segundo: segundo + ENTRE_LAS_DOS, aparte: null, dice: `no, ${suceso.numero}` },
            ]
      default:
        return [{ segundo, aparte: null, dice: `${suceso.numero}` }]
    }
  })
  if (serie !== 'suma') return oidos
  // En la suma nadie le dijo dónde acaba: sigue al mismo ritmo hasta que le avisen.
  const numeros = numerosDe(tarea)
  const fin = duracionDe(tarea)
  const ritmo = fin / numeros.length
  const deMas = Array.from({ length: Math.ceil(SEGUIRIA / ritmo) }, (_, i) => ({
    segundo: fin + ritmo * (i + 1),
    aparte: null,
    dice: `${numeros.at(-1)! + SERIES.suma.paso * (i + 1)}`,
  }))
  return [...oidos, ...deMas]
}

/** Una tarea en marcha. En la resta se detiene sola; en la suma hay que decirle que pare. */
export function actoDeSerie(tarea: TareaDeSerie, limite: 'resta.limite' | 'suma.parar'): Acto {
  const { serie, suspendida } = tarea
  const { donde, consigna } = TAREAS[serie]
  const fin = duracionDe(tarea)
  return {
    tipo: 'acto',
    donde,
    antes: `Di la consigna de memoria, ${consigna}. Con «Comience», pon en marcha el cronómetro.`,
    empezar: 'Comience',
    termina: serie === 'suma' || suspendida ? null : fin,
    reloj: {
      limite: serie === 'suma' ? fin : LIMITE_DE_SERIE,
      casilla: `${serie}-tiempo`,
      reglas: { limite, tiempo: reglaDe(serie, 'tiempo') },
    },
  }
}

/** Un momento del reto, con la tarea a la que pertenece. */
export interface MomentoDeSerie {
  momento: Momento
  tarea: TareaDeSerie | null
}

export function crearRetoDeSerie({ momentosDe, tachadas, consignas }: {
  momentosDe: (caso: CasoDeSerie) => readonly MomentoDeSerie[]
  tachadas: (caso: CasoDeSerie) => readonly Serie[]
  consignas: (caso: CasoDeSerie) => readonly Consigna[]
}): Reto<CasoDeSerie, MesaDeVoz, HojaDeSerie> {
  return {
    momentos: (caso) => momentosDe(caso).map(({ momento }) => momento),
    mesaEn(caso, indice, segundo) {
      const { momento, tarea } = momentosDe(caso)[indice] ?? {}
      if (!tarea || momento?.tipo !== 'acto') return null
      if (segundo === null) return SILENCIO
      const oidos = oirTarea(tarea).filter((uno) => uno.segundo <= segundo)
      const { aparte = null, hace } = oidos.at(-1) ?? {}
      return {
        lee: [],
        dice: oidos.flatMap(({ dice }) => dice ?? []),
        aparte,
        ...(hace && { hace }),
        alPaso: true,
      }
    },
    abrir: (hoja, caso, indice) => ({
      ...hoja,
      abierta: momentosDe(caso)[indice]?.tarea?.serie ?? null,
      // Hasta que no se decide qué le corresponde, la hoja no lo dice.
      tachadas: indice === 0 ? [] : tachadas(caso),
    }),
    totales: (caso, hoja) =>
      caso.tareas.flatMap(({ serie }) => totalesDeSerie(serie, anotadasEn(hoja, serie))),
    cotejarHoja(cotejo, { tareas }, hoja) {
      for (const tarea of tareas) {
        const { serie, sucesos } = tarea
        const { donde } = TAREAS[serie]
        const { inicio } = SERIES[serie]
        const suyas = anotadasEn(hoja, serie)
        const conPartida = suyas[0] === inicio
        if (conPartida) {
          cotejo.mal({
            regla: reglaDe(serie, 'inicio'),
            donde: `${donde}, n.º 1`,
            tuyo: `${inicio}`,
            correcto: 'Nada',
            porque: `El ${inicio} es el número de partida: no se registra.`,
          })
        } else if (suyas.length > 0 && sucesos.some(({ tipo }) => tipo === 'partida')) {
          cotejo.bien(reglaDe(serie, 'inicio'))
        }
        cotejarSecuencia<number>(cotejo, {
          donde,
          regla: reglaDe(serie, 'registro'),
          suya: conPartida ? suyas.slice(1) : suyas,
          correcta: numerosDe(tarea),
          escribir: String,
          noEsta: 'Nada: no fue una respuesta',
          porque: 'Se anota cada respuesta tal como la dice, también las equivocadas.',
        })
      }
    },
    consignas,
  }
}
