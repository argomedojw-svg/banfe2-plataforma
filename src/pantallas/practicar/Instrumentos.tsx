import { useState } from 'react'
import { escribirReloj } from '../../ui/textos'
import type { useRelojSimulado } from './reloj'

export const VELOCIDADES = [0.5, 1, 2, 4] as const

/** Segundos que se admiten de más o de menos al medir, a velocidad normal. */
export const TOLERANCIA = 2

/** Cuánto espera la persona si nadie la detiene al cumplirse el límite. */
export const DE_MAS = 30

/** El cronómetro de quien practica: se pone en marcha y se detiene a mano, como el de verdad. */
export function useCronometro(reloj: ReturnType<typeof useRelojSimulado>) {
  const [lectura, setLectura] = useState<{ desde: number; hasta: number | null } | null>(null)
  const marca = lectura ? Math.max(0, (lectura.hasta ?? reloj.segundo) - lectura.desde) : 0
  return {
    marca,
    /** `null` mientras no se detenga. */
    medido: lectura && lectura.hasta !== null ? marca : null,
    puesto: lectura !== null,
    midiendo: lectura !== null && lectura.hasta === null,
    empezar: () => setLectura({ desde: reloj.ahora(), hasta: null }),
    detener: () => lectura && setLectura({ ...lectura, hasta: reloj.ahora() }),
  }
}

export function Cronometro({
  cronometro: { marca, puesto, midiendo, empezar },
  parado,
  alDetener,
}: {
  cronometro: ReturnType<typeof useCronometro>
  /** Si la persona ya no sigue: no queda nada que medir. */
  parado: boolean
  alDetener: () => void
}) {
  return (
    <div className="cronometro">
      <p className="reloj">
        <span className="solo-lector">Tu cronómetro: </span>
        {escribirReloj(Math.floor(marca))}
      </p>
      {puesto ? (
        <button type="button" className="boton" disabled={!midiendo} onClick={alDetener}>
          Detener
        </button>
      ) : (
        <button type="button" className="boton" disabled={parado} onClick={empezar}>
          Poner en marcha
        </button>
      )}
    </div>
  )
}

export function Velocidad({
  valor,
  alCambiar,
}: {
  valor: number
  alCambiar: (velocidad: number) => void
}) {
  return (
    <label className="velocidad menor">
      Velocidad de la persona{' '}
      <select value={valor} onChange={(evento) => alCambiar(Number(evento.target.value))}>
        {VELOCIDADES.map((una) => (
          <option key={una} value={una}>
            {una}×
          </option>
        ))}
      </select>
    </label>
  )
}

/** Un botón por cada cosa que se cuenta mientras la persona trabaja. */
export function Contadores<K extends string>({
  rotulo,
  cuenta,
  nombres,
  alCambiar,
}: {
  rotulo: string
  cuenta: Readonly<Record<K, number>>
  nombres: readonly (readonly [clave: K, nombre: string])[]
  alCambiar: (cuenta: Record<K, number>) => void
}) {
  return (
    <div className="cuentas" role="group" aria-label={rotulo}>
      {nombres.map(([clave, nombre]) => (
        <div key={clave}>
          <button
            type="button"
            className="sumar"
            onClick={() => alCambiar({ ...cuenta, [clave]: cuenta[clave] + 1 })}
          >
            <span>{nombre}</span>
            <strong className="anotado numero">{cuenta[clave]}</strong>
            <span className="solo-lector">, sumar uno</span>
          </button>
          <button
            type="button"
            className="boton boton-discreto"
            disabled={cuenta[clave] === 0}
            onClick={() => alCambiar({ ...cuenta, [clave]: cuenta[clave] - 1 })}
          >
            Quitar uno
            <span className="solo-lector"> de {nombre}</span>
          </button>
        </div>
      ))}
    </div>
  )
}
