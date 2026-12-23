import { LIMITE_DEL_JUEGO } from '../../motor'
import { alinear } from '../alinear'
import { detenerse, type Momento, type Reto } from '../reto'
import type { Cotejo } from '../tipos'
import {
  cuandoToma,
  jugadasDe,
  jugadasEn,
  terminaDe,
  type CasoDeJuego,
  type Incidente,
} from './casos'
import {
  comoAnotar,
  decidirAgotado,
  decidirColumnas,
  decidirEsperar,
  decidirFinal,
  decidirMontaje,
  decidirPreguntas,
  decidirRespuesta,
  decidirSecuencia,
  decidirSiResponde,
  MESA_PUESTA,
  MESA_VACIA,
  type MesaDeJuego,
} from './guion'
import { totalesDeJuego, type Casilla, type HojaDeJuego } from './hoja'

/** Cuánto se queda a la vista lo que la persona dijo o hizo aparte. */
const SE_QUEDA = 5

function decidirIncidente(caso: CasoDeJuego, incidente: Incidente) {
  switch (incidente.tipo) {
    case 'se adelanta':
      return decidirEsperar()
    case 'amontona':
      return decidirColumnas(true)
    case 'pregunta':
      return decidirSiResponde(incidente.dice)
    case 'agota':
      return decidirAgotado(jugadasDe(caso)[incidente.carta - 1]!.bloque)
  }
}

function contarlo(caso: CasoDeJuego, incidente: Incidente): string {
  switch (incidente.tipo) {
    case 'se adelanta':
      return 'Ya tiene otra carta en la mano.'
    case 'amontona':
      return 'Junta las cartas usadas en un montón.'
    case 'pregunta':
      return `«${incidente.dice}»`
    case 'agota':
      return `Busca otra del ${jugadasDe(caso)[incidente.carta - 1]!.bloque}, y ya no quedan.`
  }
}

function momentosDe(caso: CasoDeJuego): Momento[] {
  const { incidentes, respuestas } = caso
  const agota = incidentes.some(({ tipo }) => tipo === 'agota')
  return [
    detenerse('Antes de empezar', decidirMontaje()),
    detenerse('Antes de empezar', decidirSecuencia()),
    {
      tipo: 'acto',
      donde: 'Aplicación',
      antes:
        'Di la consigna en voz alta, de memoria: al final podrás compararla. Al terminarla, pon en marcha el cronómetro. Con cada carta, di el castigo y marca su fila; si quitó puntos, también la C.',
      empezar: 'Ya dije la consigna',
      termina: terminaDe(caso),
      reloj: {
        limite: LIMITE_DEL_JUEGO,
        casilla: null,
        reglas: { limite: 'juego.limite', tiempo: 'juego.limite' },
      },
    },
    ...incidentes.map((incidente) =>
      detenerse(`Durante el juego, carta ${incidente.carta}`, decidirIncidente(caso, incidente)),
    ),
    // Si se cumple el tiempo, el final ya se decidió con el cronómetro en la mano.
    ...(terminaDe(caso) === null ? [] : [detenerse('Final', decidirFinal(caso))]),
    detenerse('Final', decidirPreguntas()),
    ...(agota ? [detenerse('Preguntas finales', decidirRespuesta(respuestas[2]))] : []),
  ]
}

const nombrar = ({ bloque, castigo }: Casilla) =>
  `Fila ${bloque}${castigo ? ' y C' : ', sin C'}`

/** «Casilla 12», o «Casillas 12 a 20» si faltan varias seguidas. */
function cotejarCasillas(
  cotejo: Cotejo,
  suyas: readonly Casilla[],
  correctas: readonly Casilla[],
) {
  const cambios = alinear(suyas, correctas, (una, otra) => una.bloque === otra.bloque)
  let sinAnotar: number[] = []
  const cerrarFaltas = () => {
    if (sinAnotar.length === 0) return
    const [primera, ultima] = [sinAnotar[0]! + 1, sinAnotar.at(-1)! + 1]
    cotejo.mal({
      regla: 'juego.registro',
      donde: primera === ultima ? `Casilla ${primera}` : `Casillas ${primera} a ${ultima}`,
      tuyo: 'Sin anotar',
      correcto:
        primera === ultima
          ? nombrar(correctas[primera - 1]!)
          : `${sinAnotar.length} cartas: ${sinAnotar.map((i) => correctas[i]!.bloque).join(' ')}`,
      porque: 'Cada carta que toma es una casilla nueva.',
    })
    sinAnotar = []
  }
  let bien = true
  let cerosBien = true
  let castigosBien = true
  for (const cambio of cambios) {
    if (cambio.tipo === 'falta') {
      sinAnotar.push(cambio.correcta)
      bien = false
      continue
    }
    cerrarFaltas()
    const suya = suyas[cambio.suya]!
    if (cambio.tipo === 'sobra') {
      bien = false
      cotejo.mal({
        regla: 'juego.registro',
        donde: `Tu casilla ${cambio.suya + 1}`,
        tuyo: nombrar(suya),
        correcto: 'Nada: no tomó esa carta',
        porque: 'Cada carta se anota una sola vez.',
      })
      continue
    }
    const correcta = correctas[cambio.correcta]!
    const donde = `Casilla ${cambio.correcta + 1}`
    if (cambio.tipo === 'cambia') {
      bien = false
      cotejo.mal({
        regla: 'juego.registro',
        donde,
        tuyo: nombrar(suya),
        correcto: nombrar(correcta),
        porque: `Tomó una carta del bloque ${correcta.bloque}.`,
      })
    } else if (suya.castigo !== correcta.castigo) {
      if (correcta.castigo) castigosBien = false
      else cerosBien = false
      cotejo.mal({
        regla: correcta.castigo ? 'juego.castigo' : 'juego.cero',
        donde,
        tuyo: nombrar(suya),
        correcto: nombrar(correcta),
        porque: correcta.castigo
          ? 'La carta de enfrente quitaba puntos: lleva también un punto en la C.'
          : 'Salió un 0: en la C no se anota nada.',
      })
    }
  }
  cerrarFaltas()
  if (suyas.length === 0) return
  if (bien) cotejo.bien('juego.registro')
  if (castigosBien) cotejo.bien('juego.castigo')
  if (cerosBien) cotejo.bien('juego.cero')
}

export const RETO_DE_JUEGO: Reto<CasoDeJuego, MesaDeJuego, HojaDeJuego> = {
  momentos: momentosDe,
  mesaEn(caso, momento, segundo) {
    const momentos = momentosDe(caso)
    const jugando = momentos.findIndex(({ tipo }) => tipo === 'acto')
    if (momento >= momentos.length) return null
    if (momento === 0) return MESA_VACIA
    if (momento < jugando || segundo === null) {
      return momento > jugando ? { ...MESA_PUESTA, jugadas: jugadasDe(caso) } : MESA_PUESTA
    }
    if (momento > jugando) return { ...MESA_PUESTA, jugadas: jugadasDe(caso) }
    const reciente = caso.incidentes.find(({ carta }) => {
      const desde = cuandoToma(caso, carta)
      return desde <= segundo && segundo < desde + SE_QUEDA
    })
    return {
      ...MESA_PUESTA,
      ...jugadasEn(caso, segundo),
      aparte: reciente ? contarlo(caso, reciente) : null,
    }
  },
  // Las respuestas a las preguntas finales se copian solas: aquí no se ensaya escribir.
  abrir(hoja, caso, momento) {
    const preguntas = momentosDe(caso).findIndex(
      (uno) => uno.tipo === 'decision' && uno.pregunta.regla === 'juego.preguntas',
    )
    return momento > preguntas ? { ...hoja, respuestas: caso.respuestas } : hoja
  },
  totales: (_caso, hoja) => totalesDeJuego(hoja),
  cotejarHoja: (cotejo, caso, { casillas }) =>
    cotejarCasillas(cotejo, casillas, jugadasDe(caso).map(comoAnotar)),
  consignas: () => [
    { cuando: 'Con los bloques en su sitio', cita: 'juego.consigna' },
    { cuando: 'Al terminar', cita: 'juego.tres-preguntas' },
  ],
}
