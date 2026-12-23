import { LISTAS } from '../../motor'
import { claveDe, cotejarSecuencia, type HojaDeEnsayos } from '../ensayos'
import { detenerse, type Momento, type Reto } from '../reto'
import { SILENCIO, type MesaDeVoz } from '../voz'
import { totalesDeOrdenamiento } from './calificacion'
import { leerEnsayo, listasDe, listasQueSobran, type CasoDeOrdenamiento } from './casos'
import { decidirListas, decidirQueSigue } from './guion'

/** Segundos entre una palabra y la siguiente. */
const PASO = 1.8
const ANTES = 1.5

function momentosDe(caso: CasoDeOrdenamiento): Momento[] {
  return [
    detenerse('Antes de empezar', decidirListas(caso)),
    ...caso.ensayos.flatMap((_, i): Momento[] => {
      const leido = leerEnsayo(caso, i)
      const { lista, ensayo, dichas } = leido
      const donde = `Lista ${lista}, ensayo ${ensayo}`
      const palabras = LISTAS[lista].join(', ')
      return [
        {
          tipo: 'acto',
          donde,
          antes:
            ensayo === 1
              ? `Di la consigna de memoria y lee la lista en voz alta: ${palabras}.`
              : `Lee otra vez la lista, igual: ${palabras}.`,
          empezar: 'Ya la leí',
          termina: ANTES + Math.max(1, dichas.length) * PASO,
          reloj: null,
        },
        detenerse(donde, decidirQueSigue(leido)),
      ]
    }),
  ]
}

/** Tras la primera decisión, cada ensayo ocupa dos momentos: oírlo y decidir. */
const ensayoDe = (caso: CasoDeOrdenamiento, momento: number) =>
  caso.ensayos[Math.floor((momento - 1) / 2)]

export const RETO_DE_ORDENAMIENTO: Reto<CasoDeOrdenamiento, MesaDeVoz, HojaDeEnsayos> = {
  momentos: momentosDe,
  mesaEn(caso, momento, segundo) {
    const hecho = ensayoDe(caso, momento)
    if (!hecho) return null
    const { lista, dichas, aparte } = hecho
    if (segundo === null) {
      // Al decidir, nadie habla: verte leer la lista otra vez daría la respuesta.
      return momento % 2 === 1 ? { ...SILENCIO, lee: LISTAS[lista] } : SILENCIO
    }
    const cuantas = Math.floor((segundo - ANTES) / PASO) + 1
    return {
      ...SILENCIO,
      dice: dichas.slice(0, Math.max(0, cuantas)),
      aparte: cuantas > 0 ? aparte : null,
      alPaso: true,
    }
  },
  abrir(hoja, caso, momento) {
    if (momento === 0) return hoja
    const hecho = ensayoDe(caso, momento)
    return {
      ...hoja,
      abierto: hecho ? claveDe(hecho.lista, hecho.ensayo) : null,
      tachadas: listasQueSobran(caso),
    }
  },
  totales: (caso, hoja) => totalesDeOrdenamiento(listasDe(caso), hoja),
  cotejarHoja(cotejo, { ensayos }, hoja) {
    for (const { lista, ensayo, dichas } of ensayos) {
      cotejarSecuencia<string>(cotejo, {
        donde: `Lista ${lista}, ensayo ${ensayo}`,
        regla: dichas.length === 0 ? 'ordenamiento.en-blanco' : 'ordenamiento.registro',
        suya: hoja.ensayos[claveDe(lista, ensayo)] ?? [],
        correcta: dichas,
        escribir: (palabra) => `«${palabra.toLowerCase()}»`,
        noEsta: 'Nada: no la dijo',
        porque:
          dichas.length === 0
            ? 'Pidió que se la repitieras: ese ensayo se deja en blanco.'
            : 'Cada palabra lleva el número del lugar en que la dijo.',
      })
    }
  },
  consignas: (caso) => [
    {
      cuando: `Antes de cada lista (${listasDe(caso).length === 3 ? '«vocal», «consonante» y las dos' : '«vocal» en la 1, «consonante» en la 2'})`,
      cita: 'ordenamiento.consigna',
    },
  ],
}
