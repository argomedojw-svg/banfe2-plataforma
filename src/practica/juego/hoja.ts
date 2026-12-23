import {
  BLOQUES,
  calificarJuego,
  CASILLAS_DEL_JUEGO,
  castigoDeBloque,
  contarJugadas,
  type BloqueDePuntos,
  type PorBloque,
} from '../../motor'
import { contar, escribirNumero } from '../../ui/textos'
import { valoresDeResumen } from '../codigos'
import type { HojaConTotales, Total } from '../reto'

/** Una columna de la tabla: la fila de la carta y, si quitó puntos, la C. */
export interface Casilla {
  bloque: BloqueDePuntos
  castigo: boolean
}

export interface HojaDeJuego extends HojaConTotales {
  casillas: readonly Casilla[]
  /** Lo que contestó a las preguntas finales. Vacío mientras no se hacen. */
  respuestas: readonly string[]
}

export const HOJA_DE_JUEGO: HojaDeJuego = { casillas: [], respuestas: [], totales: {} }

const sumar = (valores: readonly number[]) => valores.reduce((suma, valor) => suma + valor, 0)

/** «8 × 1 + 16 × 2 + … = 152.» */
const multiplicar = (cuantas: PorBloque, porCada: (bloque: BloqueDePuntos) => number) =>
  `${BLOQUES.map((bloque, i) => `${cuantas[i]} × ${porCada(bloque)}`).join(' + ')} = ${sumar(
    BLOQUES.map((bloque, i) => cuantas[i]! * porCada(bloque)),
  )}.`

/** Los conteos de cada bloque: lo primero que se saca de la tabla. */
export function conteosDeJuego({ casillas }: Pick<HojaDeJuego, 'casillas'>): Total[] {
  const { cartas, castigos } = contarJugadas(casillas)
  const deTodos = sumar(castigos)
  return [
    ...BLOQUES.map(
      (bloque, i): Total => ({
        clave: `cartas-${bloque}`,
        rotulo: `Cartas del bloque ${bloque}`,
        valor: cartas[i]!,
        regla: 'juego.registro',
        porque: `En la fila ${bloque} hay ${contar(cartas[i]!, 'punto', 'puntos')}.`,
      }),
    ),
    ...BLOQUES.map(
      (bloque, i): Total => ({
        clave: `castigos-${bloque}`,
        rotulo: `Castigos del bloque ${bloque}`,
        valor: castigos[i]!,
        regla: 'juego.castigo',
        porque: `Casillas con punto en la fila ${bloque} y también en la C: ${castigos[i]}.`,
        trampas: [
          {
            valor: cartas[i]!,
            porque: `Esas son todas las cartas del bloque ${bloque}. Cuenta solo las que tienen también un punto en la C.`,
          },
          {
            valor: deTodos,
            porque: 'Esos son los castigos de los cinco bloques. Aquí van por separado.',
          },
        ],
      }),
    ),
  ]
}

/** Lo que se calcula con los conteos: los puntos, los castigos y las dos cifras del resumen. */
export function cuentasDeJuego({ casillas }: Pick<HojaDeJuego, 'casillas'>): Total[] {
  const { cartas, castigos } = contarJugadas(casillas)
  const { puntosGanados, puntosDeCastigo, puntuacionTotal, porcentajeDeRiesgo } = calificarJuego(
    cartas,
    castigos,
  )
  const tomadas = casillas.length
  const deRiesgo = cartas[3] + cartas[4]
  const riesgo = porcentajeDeRiesgo ?? 0
  const porCien = (parte: number, entre: number) => (entre === 0 ? 0 : (100 * parte) / entre)
  return [
    {
      clave: 'cartas',
      rotulo: 'Total de cartas',
      valor: tomadas,
      regla: 'juego.registro',
      porque: `${cartas.join(' + ')} = ${tomadas}.`,
      trampas: [
        {
          valor: CASILLAS_DEL_JUEGO,
          porque: 'Esas son las casillas que hay. Cuenta solo las que tienen una carta anotada.',
        },
      ],
    },
    {
      clave: 'puntos',
      rotulo: 'Puntos ganados',
      valor: puntosGanados,
      regla: 'juego.puntos',
      porque: multiplicar(cartas, (bloque) => bloque),
      trampas: [
        {
          valor: tomadas,
          porque: 'Sumaste cartas. Cada una vale los puntos de su bloque.',
        },
      ],
    },
    {
      clave: 'castigos',
      rotulo: 'Puntos de castigo',
      valor: puntosDeCastigo,
      regla: 'juego.quita',
      porque: multiplicar(castigos, castigoDeBloque),
      trampas: [
        {
          valor: sumar(castigos),
          porque: 'Esos son los castigos que hubo. Falta multiplicarlos por lo que quita cada uno.',
        },
        {
          valor: sumar(BLOQUES.map((bloque, i) => bloque * castigos[i]!)),
          porque:
            'Multiplicaste por el valor de la carta. Cada castigo quita más de lo que dio: 2, 3, 5, 8 o 12.',
        },
      ],
    },
    {
      clave: 'total',
      rotulo: 'Puntuación total',
      valor: puntuacionTotal,
      regla: 'juego.total',
      porque: `${puntosGanados} − ${puntosDeCastigo} = ${escribirNumero(puntuacionTotal)}.`,
      trampas: [
        ...(puntuacionTotal < 0
          ? [
              {
                valor: -puntuacionTotal,
                porque: 'Falta el signo: perdió más puntos de los que ganó.',
              },
              { valor: 0, porque: 'Si sale negativa, se anota negativa.' },
            ]
          : [{ valor: -puntuacionTotal, porque: 'Restaste al revés: son los puntos menos los castigos.' }]),
        { valor: puntosGanados + puntosDeCastigo, porque: 'Los castigos se restan, no se suman.' },
        { valor: puntosGanados, porque: 'Esos son los puntos ganados. Falta restar los castigos.' },
      ],
      conSigno: true,
    },
    {
      clave: 'riesgo',
      rotulo: 'Porcentaje de cartas de riesgo',
      valor: riesgo,
      regla: 'juego.riesgo',
      porque:
        tomadas === 0
          ? 'Sin cartas anotadas no hay porcentaje.'
          : `(${cartas[3]} + ${cartas[4]}) ÷ ${tomadas} × 100 = ${escribirNumero(riesgo)}.`,
      tambien: valoresDeResumen(riesgo),
      trampas: [
        {
          valor: deRiesgo,
          porque: 'Ese es el número de cartas de riesgo, no el porcentaje.',
        },
        {
          valor: porCien(cartas[4], tomadas),
          porque: 'Contaste solo las de 5. Las de 4 también son de riesgo.',
        },
        {
          valor: porCien(deRiesgo, CASILLAS_DEL_JUEGO),
          porque: 'Dividiste entre las 54 casillas. Se divide entre las cartas que tomó.',
        },
        {
          valor: 100 - riesgo,
          porque: 'Ese es el porcentaje de las cartas de 1, 2 y 3.',
        },
      ],
    },
  ]
}

export const totalesDeJuego = (hoja: Pick<HojaDeJuego, 'casillas'>): Total[] => [
  ...conteosDeJuego(hoja),
  ...cuentasDeJuego(hoja),
]
