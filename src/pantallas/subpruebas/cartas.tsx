import { CASOS_DE_CARTAS, type CasoDeCartas } from '../../practica/cartas/casos'
import {
  elegidasPorDefecto,
  guionDeCartas,
  PIE_EN_BLANCO,
  pieDe,
  VARIABLES_DE_CARTAS,
  type EscenaDeCartas,
} from '../../practica/cartas/guion'
import { FILA_VACIA, marcasDe } from '../../practica/cartas/marcas'
import { traerCaso } from '../../practica/personas'
import type { Elegidas, Paso } from '../../practica/tipos'
import { HojaDeCartas, type FilaDeRegistro } from '../estudio/HojaDeCartas'
import { MesaDeCartas } from '../estudio/MesaDeCartas'
import type { Montaje } from '../estudio/montaje'

/** La fila correcta de cada carta, tal como debe quedar en el papel. */
export function filasDeCartas({ jugadas }: CasoDeCartas, elegidas: Elegidas): FilaDeRegistro[] {
  return jugadas.map(({ numero, letras, criterio, abreSerie, acierto, clases }) => ({
    marcas: marcasDe(letras, criterio, abreSerie).marcas,
    acierto,
    clase: elegidas[numero] ?? clases[0]?.clase ?? null,
  }))
}

const traer = (id: string) => traerCaso('cartas', CASOS_DE_CARTAS, id)

export function montarCartas(id: string, suyas: Elegidas = {}): Montaje {
  const caso = traer(id)
  const elegidas = { ...elegidasPorDefecto(caso), ...suyas }
  const pasos: Paso<EscenaDeCartas>[] = guionDeCartas(caso, elegidas)
  const filas = filasDeCartas(caso, elegidas)
  const total = pieDe(caso, elegidas)
  return {
    subprueba: 'cartas',
    caso,
    pasos,
    puntuaciones: VARIABLES_DE_CARTAS.map(({ variable, rotulo, casilla }) => ({
      variable,
      rotulo,
      valores: [total[casilla] ?? 0],
    })),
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

/** La matriz ya respondida, con el pie en blanco. */
export function ProtocoloDeCartas({ id }: { id: string }) {
  const caso = traer(id)
  return <HojaDeCartas filas={filasDeCartas(caso, elegidasPorDefecto(caso))} pie={PIE_EN_BLANCO} />
}
