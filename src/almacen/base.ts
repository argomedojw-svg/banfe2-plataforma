import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import { SIN_DETALLE } from '../detalle/registro'
import type { EvaluacionGuardada } from './evaluacion'

/** Qué versión de cada evaluación está ya en una copia de seguridad. */
export interface UltimaCopia {
  fecha: string | null
  /** Identificador → `modificada` de la versión copiada. */
  copiadas: Readonly<Record<string, string>>
}

export const SIN_COPIA: UltimaCopia = { fecha: null, copiadas: {} }

/** Lo que la tienda necesita para guardar. Las pruebas usan una en memoria. */
export interface Base {
  listar(): Promise<EvaluacionGuardada[]>
  /**
   * Guarda y devuelve la nueva revisión. Devuelve `null` sin escribir nada si otra pestaña
   * la cambió o la borró después de leerla aquí.
   */
  guardar(evaluacion: EvaluacionGuardada): Promise<number | null>
  /** Escribe sin mirar qué había: o entran todas, o no entra ninguna. */
  imponer(evaluaciones: readonly EvaluacionGuardada[]): Promise<void>
  borrar(id: string): Promise<void>
  leerCopia(): Promise<UltimaCopia>
  anotarCopia(copia: UltimaCopia): Promise<void>
  /** Avisa cuando otra pestaña cambia algo. */
  alCambiar(avisar: () => void): void
}

/** Almacén de las evaluaciones reales. El de estudio y práctica es otro, aparte. */
const NOMBRE = 'banfe2-evaluaciones'
/** Sube cuando cambia la forma de una evaluación. La 2 trajo las hojas detalladas. */
const VERSION = 2

interface Esquema extends DBSchema {
  evaluaciones: { key: string; value: EvaluacionGuardada }
  copias: { key: 'ultima'; value: UltimaCopia }
}

let conexion: Promise<IDBPDatabase<Esquema>> | null = null

function abrir(): Promise<IDBPDatabase<Esquema>> {
  conexion ??= openDB<Esquema>(NOMBRE, VERSION, {
    async upgrade(base, anterior, _nueva, cambio) {
      if (anterior < 1) {
        base.createObjectStore('evaluaciones', { keyPath: 'id' })
        base.createObjectStore('copias')
        return
      }
      // Las guardadas antes no tenían hojas: sus puntuaciones se quedan como están.
      const evaluaciones = cambio.objectStore('evaluaciones')
      for (const guardada of await evaluaciones.getAll()) {
        await evaluaciones.put({ ...SIN_DETALLE, ...guardada })
      }
    },
    // Otra pestaña trae una versión más nueva: soltar la conexión le deja actualizar.
    blocking: soltar,
    terminated: soltar,
  }).catch((fallo: unknown) => {
    conexion = null
    throw fallo
  })
  return conexion
}

function soltar(): void {
  void conexion?.then((base) => base.close()).catch(() => undefined)
  conexion = null
}

export function abrirBaseDelNavegador(): Base {
  const canal = new BroadcastChannel(NOMBRE)
  const anunciar = () => canal.postMessage('cambio')
  return {
    async listar() {
      return (await abrir()).getAll('evaluaciones')
    },

    async guardar(evaluacion) {
      const escritura = (await abrir()).transaction('evaluaciones', 'readwrite')
      const guardada = await escritura.store.get(evaluacion.id)
      if ((guardada?.revision ?? 0) !== evaluacion.revision) {
        await escritura.done
        return null
      }
      const revision = evaluacion.revision + 1
      const puesta = escritura.store.put({ ...evaluacion, revision })
      // Sin esperar respuesta: se guarda aunque la pestaña se cierre enseguida.
      escritura.commit()
      await Promise.all([puesta, escritura.done])
      anunciar()
      return revision
    },

    async imponer(evaluaciones) {
      const escritura = (await abrir()).transaction('evaluaciones', 'readwrite')
      for (const evaluacion of evaluaciones) {
        const guardada = await escritura.store.get(evaluacion.id)
        // Más alta que las dos: una pestaña que tenga la versión anterior lo notará.
        const revision = Math.max(guardada?.revision ?? 0, evaluacion.revision) + 1
        await escritura.store.put({ ...evaluacion, revision })
      }
      await escritura.done
      anunciar()
    },

    async borrar(id) {
      await (await abrir()).delete('evaluaciones', id)
      anunciar()
    },

    async leerCopia() {
      return (await (await abrir()).get('copias', 'ultima')) ?? SIN_COPIA
    },

    async anotarCopia(copia) {
      await (await abrir()).put('copias', copia, 'ultima')
      anunciar()
    },

    alCambiar(avisar) {
      canal.addEventListener('message', avisar)
    },
  }
}
