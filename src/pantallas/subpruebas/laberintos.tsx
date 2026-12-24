import { CASOS_DE_LABERINTOS, type CasoDeLaberintos } from '../../practica/laberintos/casos'
import {
  guionDeLaberintos,
  HOJA_EN_BLANCO,
  VARIABLES_DE_LABERINTOS,
} from '../../practica/laberintos/guion'
import { traerCaso } from '../../practica/personas'
import { HojaDeLaberintos } from '../estudio/HojaDeLaberintos'
import { Laberinto } from '../estudio/Laberinto'
import type { Montaje } from '../estudio/montaje'

/** Los cinco laberintos de una persona, en pequeño. */
export function LaberintosTerminados({ caso }: { caso: CasoDeLaberintos }) {
  return (
    <ul className="cinco-laberintos">
      {caso.recorridos.map(({ laberinto, puntos, largo }) => (
        <li key={laberinto}>
          <Laberinto numero={laberinto} trazo={{ puntos, largo, avance: largo }} />
        </li>
      ))}
    </ul>
  )
}

const traer = (id: string) => traerCaso('laberintos', CASOS_DE_LABERINTOS, id)

export function montarLaberintos(id: string): Montaje {
  const caso = traer(id)
  const pasos = guionDeLaberintos(caso)
  const { totales } = pasos.at(-1)!.escena.hoja
  return {
    subprueba: 'laberintos',
    caso,
    pasos,
    puntuaciones: VARIABLES_DE_LABERINTOS.map(({ variable, rotulo, total }) => ({
      variable,
      rotulo,
      valores: [totales[total] ?? 0],
    })),
    mesaEnFicha: true,
    dibujar({ paso, anotado }) {
      const { escena, clave } = pasos[paso]!
      const antes = pasos[paso - 1]?.escena.hoja ?? HOJA_EN_BLANCO
      const { laberinto, avance, segundo, hoja } = escena
      const recorrido = laberinto && caso.recorridos[laberinto - 1]
      return {
        mesa: recorrido ? (
          <Laberinto
            key={laberinto}
            numero={laberinto}
            trazo={{ puntos: recorrido.puntos, largo: recorrido.largo, avance }}
            senalar={clave && avance < recorrido.largo}
          />
        ) : (
          <LaberintosTerminados caso={caso} />
        ),
        hoja: (
          <HojaDeLaberintos
            hoja={anotado === 'todo' ? hoja : antes}
            antes={anotado === 'todo' ? antes : undefined}
            actual={laberinto ?? undefined}
          />
        ),
        segundo: laberinto && paso > 0 ? segundo : null,
      }
    },
  }
}

/** La tabla ya respondida, con los totales en blanco. */
export function ProtocoloDeLaberintos({ id }: { id: string }) {
  const { filas } = guionDeLaberintos(traer(id)).at(-1)!.escena.hoja
  return <HojaDeLaberintos hoja={{ ...HOJA_EN_BLANCO, filas }} />
}
