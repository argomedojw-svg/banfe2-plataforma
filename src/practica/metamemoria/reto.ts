import { ENSAYOS_DE_METAMEMORIA, PALABRAS_DE_METAMEMORIA } from '../../motor'
import { cotejarSecuencia } from '../ensayos'
import { detenerse, vacio, type Momento, type Reto } from '../reto'
import { SILENCIO, type MesaDeVoz } from '../voz'
import { leerEnsayos, type CasoDeMetamemoria, type EnsayoCalificado } from './casos'
import {
  decidirComoLeer,
  decidirPrimero,
  decidirQueDecir,
  decidirSinNumero,
  decidirSiSigue,
  decirPrediccion,
} from './guion'
import { totalesDeMetamemoria, type HojaDeMetamemoria } from './hoja'

/** Segundos entre una palabra y la siguiente. */
const PASO = 1.8
const ANTES = 1.5

type MomentoDeMemoria = Momento & { ensayo: EnsayoCalificado; mesa: MesaDeVoz }

function momentosDe(caso: CasoDeMetamemoria): MomentoDeMemoria[] {
  return leerEnsayos(caso).flatMap((ensayo, i): MomentoDeMemoria[] => {
    const { numero, recordadas, dichas, duda, comenta } = ensayo
    const donde = `Ensayo ${numero}`
    const contesta = `Contesta: «${decirPrediccion(ensayo)}». Anótalo en Predicción`
    const completa = recordadas === PALABRAS_DE_METAMEMORIA.length
    const despues = [
      ...(i === 0 ? [decidirQueDecir(ensayo)] : []),
      ...(i === 1 ? [decidirComoLeer()] : []),
      ...(completa || numero === ENSAYOS_DE_METAMEMORIA ? [decidirSiSigue(ensayo)] : []),
    ]
    return [
      ...(i === 0
        ? [{ ...detenerse('Antes de empezar', decidirPrimero()), ensayo, mesa: SILENCIO }]
        : []),
      ...(duda
        ? [{ ...detenerse(donde, decidirSinNumero(duda)), ensayo, mesa: { ...SILENCIO, aparte: duda } }]
        : []),
      {
        tipo: 'acto',
        donde,
        antes:
          i === 0
            ? `Di la consigna en voz alta, de memoria. ${contesta} y lee la lista, seguida y con pausa.`
            : `Dile cuántas fueron y pregúntale otra vez. ${contesta} y lee la lista, igual que antes.`,
        empezar: 'Ya la leí',
        termina: ANTES + (dichas.length + (comenta ? 1 : 0)) * PASO,
        reloj: null,
        ensayo,
        mesa: { ...SILENCIO, lee: PALABRAS_DE_METAMEMORIA, aparte: decirPrediccion(ensayo) },
      },
      ...despues.map((una) => ({ ...detenerse(donde, una), ensayo, mesa: SILENCIO })),
    ]
  })
}

export const RETO_DE_METAMEMORIA: Reto<CasoDeMetamemoria, MesaDeVoz, HojaDeMetamemoria> = {
  momentos: momentosDe,
  mesaEn(caso, momento, segundo) {
    const actual = momentosDe(caso)[momento]
    if (!actual) return null
    if (actual.tipo !== 'acto' || segundo === null) return actual.mesa
    const { dichas, comenta } = actual.ensayo
    const cuantas = Math.floor((segundo - ANTES) / PASO) + 1
    return {
      ...SILENCIO,
      dice: dichas.slice(0, Math.max(0, cuantas)),
      aparte: cuantas > dichas.length ? (comenta ?? null) : null,
      alPaso: true,
    }
  },
  abrir: (hoja, caso, momento) => ({
    ...hoja,
    abierto: momentosDe(caso)[momento]?.ensayo.clave ?? null,
  }),
  totales: (caso, hoja) => totalesDeMetamemoria(caso, hoja).todos,
  cotejarHoja(cotejo, caso, { ensayos, predicciones }) {
    for (const { numero, clave, prediccion, dichas } of leerEnsayos(caso)) {
      cotejo.comparar({
        regla: 'metamemoria.prediccion',
        donde: `Predicción, ensayo ${numero}`,
        tuyo: vacio(predicciones[clave]),
        correcto: String(prediccion),
        porque: 'Se anota arriba el número que dijo, antes de leer la lista.',
      })
      cotejarSecuencia<string>(cotejo, {
        donde: `Ensayo ${numero}`,
        regla: 'metamemoria.registro',
        suya: ensayos[clave] ?? [],
        correcta: dichas,
        escribir: (palabra) => `«${palabra}»`,
        noEsta: 'Nada: no la dijo',
        porque: 'Cada palabra lleva el número del lugar en que la dijo.',
      })
    }
  },
  consignas: () => [
    { cuando: 'Antes del primer ensayo', cita: 'metamemoria.consigna' },
    { cuando: 'Antes de los otros cuatro, tras decir el total', cita: 'metamemoria.consigna-2' },
  ],
}
