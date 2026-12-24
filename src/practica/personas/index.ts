import { sembrar } from '../../azar'
import type { IdSubprueba } from '../../contenido/tipos'
import { DATOS, type GrupoNormativo, type IdGrupo } from '../../motor'
import { leTocaLaB } from '../resta/casos'
import type { DatosDelCaso, Persona } from '../tipos'
import { semanticas } from './animales'
import { laberintos, senalamiento, stroop, visoespacial, type Hecho } from './laminas'
import { cartas, hanoi, juego } from './mesa'
import { inventarNivel, inventarPersona, type Quien } from './quien'
import { fluidez, metamemoria, ordenamiento, refranes, serie } from './voz'

/**
 * Personas ficticias con todas las subpruebas de su grupo, para calificar un protocolo entero o
 * hacer un simulacro. No se guardan: el mismo número da siempre la misma persona, con las mismas
 * respuestas, y la clave la calcula el motor.
 */
export interface PersonaCompleta {
  /** «31-55_esc10-24.7»: su grupo normativo y su número. */
  id: string
  grupo: GrupoNormativo
  persona: Persona
}

const HACER: Record<IdSubprueba, (quien: Quien) => Hecho<DatosDelCaso>> = {
  laberintos,
  senalamiento,
  ordenamiento,
  resta: (quien) => serie(quien, leTocaLaB(quien) ? ['resta40', 'resta100'] : ['resta40']),
  suma: (quien) => serie(quien, ['suma']),
  cartas,
  semanticas,
  'stroop-a': (quien) => stroop(quien, 'A'),
  fluidez,
  juego,
  refranes,
  hanoi,
  metamemoria,
  visoespacial,
  'stroop-b': (quien) => stroop(quien, 'B'),
}

const ID = /^(.+)\.([1-9]\d{0,3})$/
export const ULTIMO_NUMERO = 9999

export const escribirId = (grupo: IdGrupo, numero: number) => `${grupo}.${numero}`

const personas = new Map<string, PersonaCompleta & Pick<Quien, 'nivel'>>()
const casos = new Map<string, DatosDelCaso>()

/** `null` si ese identificador no es el de una persona inventada. */
export function buscarPersona(id: string): PersonaCompleta | null {
  const hecha = personas.get(id)
  if (hecha) return hecha
  const [, suGrupo] = ID.exec(id) ?? []
  const grupo = DATOS.grupos.find((uno) => uno.id === suGrupo)
  if (!grupo) return null
  const azar = sembrar(id)
  const nueva = { id, grupo, persona: inventarPersona(azar, grupo), nivel: inventarNivel(azar) }
  personas.set(id, nueva)
  return nueva
}

/** Lo que hace en una subprueba. Cada una tiene su propia semilla: cambiar una no mueve las demás. */
function inventarCaso(subprueba: IdSubprueba, id: string): DatosDelCaso | null {
  const clave = `${id}.${subprueba}`
  const hecho = casos.get(clave)
  if (hecho) return hecho
  const quien = buscarPersona(id)
  if (!quien) return null
  const { grupo, persona } = quien
  const { nivel } = personas.get(id)!
  const nuevo: DatosDelCaso = {
    id,
    dificultad: 'Errores típicos',
    persona,
    situaciones: [],
    ...HACER[subprueba]({ azar: sembrar(clave), persona, grupo, nivel }),
  }
  casos.set(clave, nuevo)
  return nuevo
}

/** Un ejemplo escrito a mano o, si no lo hay con ese nombre, lo que hizo una persona inventada. */
export function traerCaso<C extends DatosDelCaso>(
  subprueba: IdSubprueba,
  escritos: readonly C[],
  id: string,
): C {
  const caso = escritos.find((uno) => uno.id === id) ?? inventarCaso(subprueba, id)
  if (!caso) throw new Error(`No hay ningún caso «${id}»`)
  // Cada generador devuelve justo lo que pide el caso de su subprueba.
  return caso as C
}
