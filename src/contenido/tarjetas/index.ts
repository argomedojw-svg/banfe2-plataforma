import { DE_QUE, rutaDeEstudio, type DeQue } from '../deQue'
import { TARJETAS_DE_CONSIGNA } from './consignas'
import { TARJETAS_DE_CRITERIO } from './criterios'
import { TARJETAS_DE_EDAD } from './edades'
import { TARJETAS_DE_TIEMPO } from './tiempos'
import type { Tarjeta, Tarjetas, Tema } from './tipos'

export type { Tarjeta, Tema } from './tipos'

const POR_TEMA: Record<Tema, Tarjetas> = {
  consigna: TARJETAS_DE_CONSIGNA,
  tiempo: TARJETAS_DE_TIEMPO,
  edad: TARJETAS_DE_EDAD,
  criterio: TARJETAS_DE_CRITERIO,
}

export const TEMAS = Object.keys(POR_TEMA) as Tema[]

export const NOMBRE_DE_TEMA: Record<Tema, string> = {
  consigna: 'Consignas',
  tiempo: 'Tiempos',
  edad: 'Edades',
  criterio: 'Criterios',
}

export type TarjetaSituada = Tarjeta & {
  /** `tema/subprueba.asunto`. Con él se guarda cuándo vuelve: no lo cambies. */
  id: string
  tema: Tema
  de: DeQue
}

/**
 * Todas, en el orden en que se estudian: subprueba por subprueba, y al final lo que vale para toda
 * la batería.
 */
export const TARJETAS: readonly TarjetaSituada[] = DE_QUE.flatMap((de) =>
  TEMAS.flatMap((tema) =>
    Object.entries(POR_TEMA[tema])
      .filter(([clave]) => clave.startsWith(`${de}.`))
      .map(([clave, tarjeta]) => ({ ...tarjeta, id: `${tema}/${clave}`, tema, de })),
  ),
)

const POR_ID = new Map(TARJETAS.map((tarjeta) => [tarjeta.id, tarjeta]))

export const tarjetaDe = (id: string): TarjetaSituada | undefined => POR_ID.get(id)

export const rutaDeTarjeta = ({ de, pantalla }: TarjetaSituada) => rutaDeEstudio(de, pantalla)
