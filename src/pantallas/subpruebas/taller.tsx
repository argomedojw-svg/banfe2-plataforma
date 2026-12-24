import type { ComponentType } from 'react'
import { puntuacionesDe } from '../../practica/codigos'
import type { Definicion } from '../../practica/definicion'
import { traerCaso } from '../../practica/personas'
import type { HojaConTotales } from '../../practica/reto'
import type { DatosDelCaso, Elegidas } from '../../practica/tipos'
import type { Montaje } from '../estudio/montaje'
import { RetoEnVivo } from '../practicar/RetoEnVivo'
import type { Piezas } from './piezas'

/** Cómo se ve una subprueba al practicarla. Los datos y las reglas están en `src/practica`. */
export interface Taller {
  montar: (caso: string, elegidas?: Elegidas) => Montaje
  Reto: ComponentType<{ id: string }>
  /** La hoja de registro ya respondida, con los totales en blanco. */
  Protocolo: ComponentType<{ id: string }>
}

/** La demostración, la práctica guiada y el reto de una subprueba. */
export function crearTaller<C extends DatosDelCaso, M, H extends HojaConTotales>(
  definicion: Definicion<C, M, H>,
  piezas: Piezas<C, M, H>,
): Taller {
  const { subprueba, casos, guion, resumen, enBlanco, sinCalificar = (hoja) => hoja } = definicion
  const { Mesa, Hoja, mesaEnFicha } = piezas
  const traer = (id: string) => traerCaso(subprueba, casos, id)
  return {
    montar(id) {
      const caso = traer(id)
      const pasos = guion(caso)
      return {
        subprueba,
        caso,
        pasos,
        puntuaciones: puntuacionesDe(caso.persona, resumen, pasos.at(-1)!.escena.hoja.totales),
        ...(mesaEnFicha && { mesaEnFicha }),
        dibujar({ paso, anotado }) {
          const { mesa, mesaAntes, hoja, segundo } = pasos[paso]!.escena
          const resuelto = anotado === 'todo'
          const antes = pasos[paso - 1]?.escena.hoja ?? enBlanco(caso)
          const enLaMesa = resuelto ? mesa : (mesaAntes ?? mesa)
          return {
            mesa: enLaMesa && <Mesa caso={caso} mesa={enLaMesa} />,
            hoja: <Hoja caso={caso} hoja={resuelto ? hoja : antes} />,
            segundo,
          }
        },
      }
    },
    Reto: ({ id }) => <RetoEnVivo definicion={definicion} piezas={piezas} id={id} />,
    Protocolo({ id }) {
      const caso = traer(id)
      const { hoja } = guion(caso).at(-1)!.escena
      return <Hoja caso={caso} hoja={{ ...sinCalificar(hoja, caso), totales: {} }} />
    },
  }
}
