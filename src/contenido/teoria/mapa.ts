import type { IdSubprueba } from '../tipos'

export interface NivelDelMapa {
  nombre: string
  region: string
  procesos: readonly { nombre: string; subpruebas: readonly IdSubprueba[] }[]
}

/**
 * Tabla 2-1 del manual, de lo más complejo a lo más básico. La subprueba de cada proceso sale de
 * «Estructura», en el mismo capítulo.
 */
export const MAPA_CONCEPTUAL: readonly NivelDelMapa[] = [
  {
    nombre: 'Metafunciones',
    region: 'Prefrontal anterior',
    procesos: [
      { nombre: 'Metamemoria', subpruebas: ['metamemoria'] },
      { nombre: 'Comprensión de sentido figurado', subpruebas: ['refranes'] },
      { nombre: 'Actitud abstracta', subpruebas: ['semanticas'] },
    ],
  },
  {
    nombre: 'Funciones ejecutivas',
    region: 'Dorsolateral',
    procesos: [
      { nombre: 'Fluidez verbal', subpruebas: ['fluidez'] },
      { nombre: 'Productividad', subpruebas: ['semanticas'] },
      { nombre: 'Flexibilidad mental', subpruebas: ['cartas'] },
      { nombre: 'Planeación visoespacial', subpruebas: ['laberintos'] },
      { nombre: 'Planeación secuencial', subpruebas: ['hanoi'] },
      { nombre: 'Secuenciación inversa', subpruebas: ['resta', 'suma'] },
      { nombre: 'Control de codificación', subpruebas: [] },
    ],
  },
  {
    nombre: 'Memoria de trabajo',
    region: 'Dorsolateral',
    procesos: [
      { nombre: 'Memoria de trabajo visual autodirigida', subpruebas: ['senalamiento'] },
      { nombre: 'Memoria de trabajo verbal-ordenamiento', subpruebas: ['ordenamiento'] },
      { nombre: 'Memoria de trabajo visoespacial-secuencial', subpruebas: ['visoespacial'] },
    ],
  },
  {
    nombre: 'Funciones básicas',
    region: 'Orbitofrontal y medial',
    procesos: [
      { nombre: 'Control inhibitorio', subpruebas: ['stroop-a', 'stroop-b'] },
      { nombre: 'Seguimiento de reglas', subpruebas: ['laberintos'] },
      { nombre: 'Procesamiento riesgo-beneficio', subpruebas: ['juego'] },
    ],
  },
]
