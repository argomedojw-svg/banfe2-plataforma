import { LABERINTOS, type NumeroDeLaberinto, type Punto } from '../../contenido/laminas/laberintos'
import { cortar } from '../../practica/laberintos/geometria'

export interface Trazo {
  puntos: readonly Punto[]
  largo: number
  /** Cuánto se ve dibujado. */
  avance: number
}

const unir = (puntos: readonly Punto[]) => `M${puntos.map(([x, y]) => `${x} ${y}`).join('L')}`

/** Los tres trazos de un asterisco, para no depender de cómo lo dibuje la tipografía. */
const ASTERISCO = [0, 60, 120].map((grados) => {
  const radianes = (grados * Math.PI) / 180
  const [x, y] = [Math.sin(radianes), Math.cos(radianes)]
  return `M${-x} ${-y}L${x} ${y}`
})

/** Un laberinto del protocolo, con la línea de la persona si ya empezó. */
export function Laberinto({
  numero,
  trazo,
  senalar = false,
}: {
  numero: NumeroDeLaberinto
  trazo?: Trazo
  /** Rodea la punta del lápiz: ahí acaba de pasar algo. */
  senalar?: boolean
}) {
  const { ancho, alto, inicio, salida, horizontales, verticales } = LABERINTOS[numero]
  // Los grosores se miden en el dibujo: así los cinco se ven iguales a cualquier tamaño.
  const unidad = Math.max(ancho, alto) / 100
  const paredes = [
    ...horizontales.map(([y, x1, x2]) => `M${x1} ${y}H${x2}`),
    ...verticales.map(([x, y1, y2]) => `M${x} ${y1}V${y2}`),
  ].join('')
  const punta = trazo && trazo.avance > 0 ? cortar(trazo.puntos, trazo.avance).at(-1) : undefined

  return (
    <svg
      className="laberinto"
      viewBox={`0 0 ${ancho} ${alto}`}
      role="img"
      aria-label={`Laberinto ${numero}`}
    >
      <path className="paredes" d={paredes} strokeWidth={unidad * 0.46} />
      <path
        className="asterisco"
        d={ASTERISCO.join('')}
        transform={`translate(${inicio[0]} ${inicio[1]}) scale(${unidad * 1.7})`}
        strokeWidth={0.32}
      />
      <text
        className="salida"
        x={salida[0]}
        y={salida[1]}
        fontSize={unidad * 5.4}
        textAnchor="middle"
        dominantBaseline="central"
      >
        S
      </text>
      {trazo && punta && (
        <>
          <path
            className="lapiz"
            d={unir(trazo.puntos)}
            strokeWidth={unidad * 0.85}
            pathLength={trazo.largo}
            style={{ strokeDasharray: `${trazo.avance} ${trazo.largo + 1}` }}
          />
          {senalar && (
            <circle
              key={trazo.avance}
              className="senal"
              cx={punta[0]}
              cy={punta[1]}
              r={unidad * 3.4}
              strokeWidth={unidad * 0.6}
            />
          )}
        </>
      )}
    </svg>
  )
}
