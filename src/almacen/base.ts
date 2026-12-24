import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import { EN_BLANCO, type EvaluacionGuardada } from './evaluacion'

/** Lo que la tienda necesita para guardar. Las pruebas usan una en memoria. */
export interface Base {
  listar(): Promise<EvaluacionGuardada[]>
  /**
   * Guarda y devuelve la nueva revisión. Devuelve `null` sin escribir nada si otra pestaña
   * la cambió o la borró después de leerla aquí.
   */
  guardar(evaluacion: EvaluacionGuardada): Promise<number | null>
  /** Escribe sin mirar qué había. */
  imponer(evaluacion: EvaluacionGuardada): Promise<void>
  borrar(id: string): Promise<void>
  /** Avisa cuando otra pestaña cambia algo. */
  alCambiar(avisar: () => void): void
}

/** Las aplicaciones de práctica van aparte de las evaluaciones reales. */
export type Almacen = 'banfe2-evaluaciones' | 'banfe2-practica'

/**
 * Sube cuando cambia la forma de una evaluación. La 2 trajo las hojas detalladas; la 3, los datos
 * de la aplicación y el informe, y quitó el registro de copias de seguridad.
 */
const VERSION = 3

interface Esquema extends DBSchema {
  evaluaciones: { key: string; value: EvaluacionGuardada }
}

export function abrirBaseDelNavegador(nombre: Almacen): Base {
  let conexion: Promise<IDBPDatabase<Esquema>> | null = null

  function abrir(): Promise<IDBPDatabase<Esquema>> {
    conexion ??= openDB<Esquema>(nombre, VERSION, {
      async upgrade(base, anterior, _nueva, cambio) {
        if (anterior < 1) {
          base.createObjectStore('evaluaciones', { keyPath: 'id' })
          return
        }
        // Hasta la versión 2 había otro almacén, que ya no está en el esquema.
        const antigua = base as unknown as IDBPDatabase
        if (antigua.objectStoreNames.contains('copias')) antigua.deleteObjectStore('copias')
        // Lo que no existía entonces se queda en blanco; lo guardado no se toca.
        const evaluaciones = cambio.objectStore('evaluaciones')
        for (const guardada of await evaluaciones.getAll()) {
          await evaluaciones.put({ ...EN_BLANCO, ...guardada })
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

  const canal = new BroadcastChannel(nombre)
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

    async imponer(evaluacion) {
      const escritura = (await abrir()).transaction('evaluaciones', 'readwrite')
      const guardada = await escritura.store.get(evaluacion.id)
      // Más alta que las dos: una pestaña que tenga la versión anterior lo notará.
      const revision = Math.max(guardada?.revision ?? 0, evaluacion.revision) + 1
      await escritura.store.put({ ...evaluacion, revision })
      await escritura.done
      anunciar()
    },

    async borrar(id) {
      await (await abrir()).delete('evaluaciones', id)
      anunciar()
    },

    alCambiar(avisar) {
      canal.addEventListener('message', avisar)
    },
  }
}
