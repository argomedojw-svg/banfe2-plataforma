import { useState } from 'react'
import { marcasDeStroop } from '../../../detalle/calcular'
import { leyoHasta } from '../../../detalle/cambios'
import { conCasilla } from '../../../detalle/casillas'
import type { Hojas } from '../../../detalle/hojas'
import { calificarStroop, MAXIMO_STROOP, type FormaStroop } from '../../../motor'
import { PieDeHoja } from '../../subpruebas/PieDeHoja'
import { ClaveStroop } from '../../subpruebas/stroop'
import { Opcion, ParaAnotar, type PropsDeHoja } from './piezas'

type AlPulsar = 'error' | 'omitida' | 'ultima'

const ROTULO: Record<AlPulsar, string> = {
  error: 'Error',
  omitida: 'No la leyó',
  ultima: 'Es la última que leyó',
}

function Stroop({
  forma,
  hoja,
  alAnotar,
  cerrada,
}: {
  forma: FormaStroop
  hoja: Hojas['stroop-a']
  alAnotar: (hoja: Hojas['stroop-a']) => void
  cerrada: boolean
}) {
  const { marcas, leidas } = hoja
  const [elegido, setElegido] = useState<AlPulsar>('error')
  // Hasta saber cuántas leyó no hay nada que marcar.
  const hace = leidas === null ? 'ultima' : elegido

  function pulsar(indice: number): void {
    if (hace === 'ultima') {
      alAnotar(leyoHasta(hoja, indice + 1))
      setElegido('error')
      return
    }
    const cual = indice as 0
    const marca = marcas[cual] === hace ? null : hace
    alAnotar({ ...hoja, marcas: conCasilla(marcas, cual, marca) })
  }

  return (
    <div className="hoja-stroop">
      <ParaAnotar>
        <div className="botones" role="group" aria-label="Qué anotas al pulsar una palabra">
          <span className="menor">Al pulsar una palabra:</span>
          {(['error', 'omitida', 'ultima'] as const).map((uno) => (
            <Opcion key={uno} elegida={uno === hace} alElegir={() => setElegido(uno)}>
              {ROTULO[uno]}
            </Opcion>
          ))}
        </div>
        <div className="botones">
          <Opcion
            elegida={leidas === MAXIMO_STROOP}
            alElegir={() => alAnotar(leyoHasta(hoja, MAXIMO_STROOP))}
          >
            Leyó las 84
          </Opcion>
          {leidas === null && (
            <span className="menor">Empieza por aquí, o pulsa la última palabra que leyó.</span>
          )}
        </div>
      </ParaAnotar>
      <ClaveStroop
        forma={forma}
        hoja={{ marcas, leidas: leidas ?? 0, avisos: {} }}
        alPulsar={cerrada ? undefined : pulsar}
        pulsables={hace === 'ultima' ? MAXIMO_STROOP : (leidas ?? 0)}
      />
      <PieDeHoja
        casillas={[
          ['leidas', 'Palabras leídas'],
          ['no-stroop', 'Errores no Stroop'],
        ]}
        totales={
          leidas === null
            ? {}
            : { leidas, 'no-stroop': calificarStroop(forma, marcasDeStroop(hoja)).erroresNoStroop }
        }
      />
      <p className="nota">
        Palomita, la dijo bien; X, error, aunque se corrigiera; raya, no la leyó. Las que no leyó no
        son ni aciertos ni errores.
      </p>
    </div>
  )
}

export const StroopA = (props: PropsDeHoja<'stroop-a'>) => <Stroop forma="A" {...props} />

export const StroopB = (props: PropsDeHoja<'stroop-b'>) => <Stroop forma="B" {...props} />
