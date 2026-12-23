import type { ReactNode } from 'react'
import type { IdSubprueba } from '../../contenido/tipos'
import { CASOS_DE_CARTAS, type CasoDeCartas } from '../../practica/cartas/casos'
import {
  elegidasPorDefecto,
  guionDeCartas,
  type EscenaDeCartas,
} from '../../practica/cartas/guion'
import {
  FILA_VACIA,
  marcasDe,
  type FilaDeMarcas,
  type Renglon,
} from '../../practica/cartas/marcas'
import { CASOS_DE_LABERINTOS, type CasoDeLaberintos } from '../../practica/laberintos/casos'
import { guionDeLaberintos, HOJA_EN_BLANCO } from '../../practica/laberintos/guion'
import type { DatosDelCaso, Elegidas, Paso } from '../../practica/tipos'
import { HojaDeCartas, type FilaDeRegistro } from './HojaDeCartas'
import { HojaDeLaberintos } from './HojaDeLaberintos'
import { Laberinto } from './Laberinto'
import { MesaDeCartas } from './MesaDeCartas'

export interface Vista {
  paso: number
  /**
   * Hasta dónde se ve anotado. En la práctica guiada la hoja no se llena hasta que se
   * responde: primero las marcas de la fila y después la clase de error.
   */
  anotado: 'antes' | 'sin-clase' | 'todo'
  /** Las marcas que se están poniendo en la fila de la carta actual. */
  borrador?: FilaDeMarcas | undefined
}

/** Un caso listo para verse: sus pasos y cómo quedan la mesa y la hoja en cada uno. */
export interface Montaje {
  subprueba: IdSubprueba
  caso: DatosDelCaso
  pasos: readonly Paso<unknown>[]
  dibujar: (vista: Vista) => { mesa: ReactNode; hoja: ReactNode; segundo: number | null }
  /** El ensayo de una carta, para corregir sus marcas. Solo en Clasificación de cartas. */
  renglonDe?: (ensayo: number) => Renglon
}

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

function montarLaberintos(caso: CasoDeLaberintos): Montaje {
  const pasos = guionDeLaberintos(caso)
  return {
    subprueba: 'laberintos',
    caso,
    pasos,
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

/** La fila correcta de cada carta, tal como debe quedar en el papel. */
export function filasDeCartas({ jugadas }: CasoDeCartas, elegidas: Elegidas): FilaDeRegistro[] {
  return jugadas.map(({ numero, letras, criterio, abreSerie, acierto, clases }) => ({
    marcas: marcasDe(letras, criterio, abreSerie).marcas,
    acierto,
    clase: elegidas[numero] ?? clases[0]?.clase ?? null,
  }))
}

function montarCartas(caso: CasoDeCartas, suyas: Elegidas): Montaje {
  const elegidas = { ...elegidasPorDefecto(caso), ...suyas }
  const pasos: Paso<EscenaDeCartas>[] = guionDeCartas(caso, elegidas)
  const filas = filasDeCartas(caso, elegidas)
  return {
    subprueba: 'cartas',
    caso,
    pasos,
    dibujar({ paso, anotado, borrador = FILA_VACIA }) {
      const { puestas, pie, segundo } = pasos[paso]!.escena
      const pieAntes = pasos[paso - 1]?.escena.pie
      const visibles = filas.slice(0, puestas)
      const enBorrador = anotado === 'antes' && puestas > (pasos[paso - 1]?.escena.puestas ?? 0)
      if (enBorrador) visibles[puestas - 1] = { marcas: borrador, acierto: null, clase: null }
      else if (anotado === 'sin-clase') {
        visibles[puestas - 1] = { ...visibles[puestas - 1]!, clase: null }
      }
      return {
        mesa: <MesaDeCartas puestas={caso.jugadas.slice(0, puestas)} />,
        hoja: (
          <HojaDeCartas
            filas={visibles}
            // Al anotar el tiempo ya no hay ninguna fila en curso.
            actual={pie.tiempo === null ? Math.max(1, puestas) : undefined}
            pie={anotado === 'todo' || !pieAntes ? pie : pieAntes}
          />
        ),
        segundo: paso > 0 ? segundo : null,
      }
    },
    renglonDe(ensayo) {
      const { numero, letras, criterio, abreSerie } = caso.jugadas[ensayo - 1]!
      if (!criterio) throw new Error(`La carta ${numero} no tiene criterio: faltaría decidirlo`)
      return { numero, letras, criterio, abreSerie }
    },
  }
}

export function casosDe(subprueba: IdSubprueba): readonly DatosDelCaso[] {
  return subprueba === 'laberintos' ? CASOS_DE_LABERINTOS : CASOS_DE_CARTAS
}

export function montar(
  subprueba: IdSubprueba,
  id: string,
  elegidas: Elegidas = {},
): Montaje | undefined {
  if (subprueba === 'laberintos') {
    const caso = CASOS_DE_LABERINTOS.find((uno) => uno.id === id)
    return caso && montarLaberintos(caso)
  }
  const caso = CASOS_DE_CARTAS.find((uno) => uno.id === id)
  return caso && montarCartas(caso, elegidas)
}
