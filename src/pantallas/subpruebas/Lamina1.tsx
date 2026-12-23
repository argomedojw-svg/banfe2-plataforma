import type { CSSProperties, ReactNode } from 'react'
import lamina1 from '../../contenido/laminas/lamina-1.png'
import { LAMINA_1, type Figura } from '../../motor'
import type { MesaDeLamina1 } from '../../practica/figuras'
import { enumerar } from '../../ui/textos'
import { LaminaConLugares } from './LaminaConLugares'

/** La lámina con sus 25 lugares encima, para señalar o escribir sobre cada figura. */
export function Lamina1({ sobre }: { sobre?: (figura: Figura) => ReactNode }) {
  return (
    <LaminaConLugares
      numero={1}
      imagen={lamina1}
      ancho={1620}
      alto={1171}
      filas={LAMINA_1}
      sobre={sobre}
    />
  )
}

/** Los lugares en que se señaló una figura: el 3, o el 3 y el 6 si la repitió. */
const lugaresDe = (camino: readonly Figura[], figura: Figura) =>
  camino.flatMap((una, i) => (una === figura ? [i + 1] : []))

/** La mesa: el dedo sobre una figura, o el camino de un ensayo entero, numerado. */
export function LaminaSenalada({ mesa: { dedo, camino, de, voz } }: { mesa: MesaDeLamina1 }) {
  return (
    <div className="senalando" data-de={de} key={camino.join()}>
      <Lamina1
        sobre={(figura) => {
          const lugares = lugaresDe(camino, figura)
          if (figura !== dedo && lugares.length === 0) return null
          return (
            <span
              className="dedo"
              // Cada figura del camino aparece a su turno, como al señalarla.
              style={{ '--turno': (lugares[0] ?? 1) - 1 } as CSSProperties}
            >
              {lugares.length > 0 && <b>{lugares.join(', ')}</b>}
            </span>
          )
        }}
      />
      <p className="solo-lector" role="status">
        {dedo ?? ''}
      </p>
      {voz && <p className="se-oye">«{voz}»</p>}
    </div>
  )
}

/** La copia de la lámina que trae el protocolo: junto a cada figura, cuándo la señaló. */
export function LaminaNumerada({
  senaladas,
  alAnotar,
}: {
  senaladas: readonly Figura[]
  alAnotar?: ((senaladas: Figura[]) => void) | undefined
}) {
  return (
    <div className="lamina-numerada">
      <Lamina1
        sobre={(figura) => {
          const lugares = lugaresDe(senaladas, figura)
          const numeros = lugares.length > 0 && <b className="anotado">{lugares.join(', ')}</b>
          if (!alAnotar) return numeros
          return (
            <button type="button" onClick={() => alAnotar([...senaladas, figura])}>
              <span className="solo-lector">Anotar {figura}. </span>
              {numeros}
            </button>
          )
        }}
      />
      {alAnotar && (
        <QuitarElUltimo
          queda={senaladas.length > 0}
          alQuitar={() => alAnotar(senaladas.slice(0, -1))}
        />
      )}
      {!alAnotar && senaladas.length > 0 && (
        <p className="solo-lector">Orden anotado: {enumerar(senaladas)}.</p>
      )}
    </div>
  )
}

export function QuitarElUltimo({ queda, alQuitar }: { queda: boolean; alQuitar: () => void }) {
  return (
    <button type="button" className="boton boton-discreto" disabled={!queda} onClick={alQuitar}>
      Quitar el último
    </button>
  )
}
