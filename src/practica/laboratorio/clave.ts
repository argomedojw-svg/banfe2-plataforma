import { CON_FICHA } from '../../contenido/fichas'
import { alcanceDe } from '../../contenido/teoria/edades'
import type { IdSubprueba } from '../../contenido/tipos'
import {
  calificar,
  variablesDelGrupo,
  type Area,
  type IdGrupo,
  type Naturales,
  type Resultado,
} from '../../motor'
import { PRACTICAS } from '..'
import { valoresDeResumen, type FilaDeResumen } from '../codigos'
import type { Cuenta } from '../cuentas'
import { buscarPersona, escribirId, ULTIMO_NUMERO, type PersonaCompleta } from '../personas'

/** Una puntuación natural que sale de una hoja y pasa a la de resumen. */
export interface PorContar extends Pick<FilaDeResumen, 'variable' | 'rotulo'> {
  area: Area
  /** Las directas se suman sin pasar por la tabla A. */
  via: 'codigo' | 'directa'
  cuenta: Cuenta
}

export interface HojaRespondida {
  subprueba: IdSubprueba
  porContar: readonly PorContar[]
  /** Todas las cuentas de la hoja, también las que se quedan en ella. */
  cuentas: readonly Cuenta[]
}

/** El protocolo entero de una persona inventada, con su clave. */
export interface Protocolo extends PersonaCompleta {
  /** Las subpruebas de su grupo, en el orden en que se aplican. */
  hojas: readonly HojaRespondida[]
}

const protocolos = new Map<string, Protocolo>()

/** `null` si ese identificador no es el de una persona inventada. */
export function buscarProtocolo(id: string): Protocolo | null {
  const hecho = protocolos.get(id)
  if (hecho) return hecho
  const quien = buscarPersona(id)
  if (!quien) return null
  const pedidas = new Map(variablesDelGrupo(quien.grupo).map((una) => [una.variable, una]))
  const hojas = CON_FICHA.filter((una) => alcanceDe(una, quien.grupo.id) !== 'no').map(
    (subprueba): HojaRespondida => {
      const { resumen, cuentas } = PRACTICAS[subprueba].cuentas(id)
      return {
        subprueba,
        cuentas,
        porContar: resumen.flatMap(({ variable, rotulo, clave }) => {
          const pedida = pedidas.get(variable)
          const cuenta = cuentas.find((una) => una.clave === clave)
          return pedida && cuenta ? [{ ...pedida, rotulo, cuenta }] : []
        }),
      }
    },
  )
  const nuevo = { ...quien, hojas }
  protocolos.set(id, nuevo)
  return nuevo
}

/** Las naturales correctas. De un 0.5 exacto, la de abajo: el manual no dice cuál. */
export const naturalesDe = ({ hojas }: Pick<Protocolo, 'hojas'>): Naturales =>
  Object.fromEntries(
    hojas.flatMap(({ porContar }) =>
      porContar.map(({ variable, cuenta }) => [variable, valoresDeResumen(cuenta.valor)[0]!]),
    ),
  )

export const resultadoDe = (
  { persona: { edad, escolaridad } }: Pick<Protocolo, 'persona'>,
  naturales: Naturales,
): Resultado => calificar({ edad, escolaridad, naturales })

/** Si se califica de principio a fin sin tocar una errata ni salirse de las tablas. */
export function seCierra(protocolo: Protocolo): boolean {
  const resultado = resultadoDe(protocolo, naturalesDe(protocolo))
  if (resultado.tipo !== 'con-baremo') return false
  const { areas, total } = resultado
  return [areas.OM, areas.PFA, areas.DL, total].every(
    ({ estado, normalizada }) => estado === 'completa' && normalizada?.tipo === 'exacta',
  )
}

/** Alguien de ese grupo que no se haya visto, y cuyo protocolo se pueda cerrar. */
export function inventarProtocolo(grupo: IdGrupo, vistos: ReadonlySet<string>): Protocolo {
  for (;;) {
    const id = escribirId(grupo, 1 + Math.floor(Math.random() * ULTIMO_NUMERO))
    const protocolo = vistos.has(id) ? null : buscarProtocolo(id)
    if (protocolo && seCierra(protocolo)) return protocolo
  }
}
