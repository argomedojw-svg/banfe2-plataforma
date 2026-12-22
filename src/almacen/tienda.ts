import { SIN_COPIA, type Base, type UltimaCopia } from './base'
import type { EvaluacionGuardada } from './evaluacion'

/** Una evaluación que tiene algo sin escribir, o que no se pudo escribir. */
export type Escritura = 'guardando' | 'conflicto' | { fallo: string }

export interface Estado {
  carga: 'cargando' | 'lista' | { fallo: string }
  evaluaciones: readonly EvaluacionGuardada[]
  copia: UltimaCopia
  /** Solo figuran las que no están guardadas. */
  escrituras: Readonly<Record<string, Escritura>>
}

const describir = (fallo: unknown): string =>
  fallo instanceof Error ? fallo.message : String(fallo)

function sinClave<T>(registro: Readonly<Record<string, T>>, clave: string): Record<string, T> {
  const { [clave]: _, ...resto } = registro
  return resto
}

/**
 * Tiene las evaluaciones en memoria y escribe cada cambio en cuanto ocurre. Las pantallas
 * leen de aquí, así que nunca ven una versión anterior a la que se está editando.
 */
export function crearTienda(base: Base) {
  let estado: Estado = {
    carga: 'cargando',
    evaluaciones: [],
    copia: SIN_COPIA,
    escrituras: {},
  }
  const oyentes = new Set<() => void>()
  const enVuelo = new Set<string>()
  const enBorrado = new Set<string>()
  let cambiosEnDisco = 0

  function publicar(cambio: Partial<Estado>): void {
    estado = { ...estado, ...cambio }
    oyentes.forEach((avisar) => avisar())
  }

  const buscar = (id: string) => estado.evaluaciones.find((evaluacion) => evaluacion.id === id)

  function poner(evaluacion: EvaluacionGuardada): void {
    publicar({
      evaluaciones: [
        ...estado.evaluaciones.filter(({ id }) => id !== evaluacion.id),
        evaluacion,
      ],
    })
  }

  function quitar(id: string): void {
    publicar({
      evaluaciones: estado.evaluaciones.filter((evaluacion) => evaluacion.id !== id),
      escrituras: sinClave(estado.escrituras, id),
    })
  }

  function marcar(id: string, escritura: Escritura | null): void {
    const { escrituras } = estado
    publicar({
      escrituras: escritura ? { ...escrituras, [id]: escritura } : sinClave(escrituras, id),
    })
  }

  /** Escribe la versión actual y repite si cambió mientras se escribía. */
  async function escribir(id: string): Promise<void> {
    if (enVuelo.has(id)) return
    enVuelo.add(id)
    marcar(id, 'guardando')
    try {
      for (let enviada = buscar(id); enviada; ) {
        const revision = await base.guardar(enviada)
        const actual = buscar(id)
        if (!actual) return
        if (revision === null) return marcar(id, 'conflicto')
        cambiosEnDisco += 1
        poner({ ...actual, revision })
        if (actual === enviada) return marcar(id, null)
        enviada = buscar(id)
      }
    } catch (fallo) {
      if (buscar(id)) marcar(id, { fallo: describir(fallo) })
    } finally {
      enVuelo.delete(id)
    }
  }

  /** Vuelve a leer todo, sin pisar lo que aquí está por escribir. */
  async function releer(): Promise<void> {
    let leidas: EvaluacionGuardada[]
    let copia: UltimaCopia
    let hechas: number
    do {
      // Si algo se escribe durante la lectura, lo leído puede ser anterior.
      hechas = cambiosEnDisco
      ;[leidas, copia] = await Promise.all([base.listar(), base.leerCopia()])
    } while (hechas !== cambiosEnDisco)
    const { evaluaciones, escrituras } = estado
    publicar({
      carga: 'lista',
      copia,
      evaluaciones: [
        ...leidas.filter(({ id }) => !(id in escrituras) && !enBorrado.has(id)),
        ...evaluaciones.filter(({ id }) => id in escrituras),
      ],
    })
  }

  return {
    leer: (): Estado => estado,

    suscribir(avisar: () => void): () => void {
      oyentes.add(avisar)
      return () => oyentes.delete(avisar)
    },

    async iniciar(): Promise<void> {
      try {
        base.alCambiar(() => void releer().catch(() => undefined))
        await releer()
      } catch (fallo) {
        publicar({ carga: { fallo: describir(fallo) } })
      }
    },

    agregar(evaluacion: EvaluacionGuardada): void {
      poner(evaluacion)
      void escribir(evaluacion.id)
    },

    cambiar(id: string, cambio: Partial<EvaluacionGuardada>): void {
      const actual = buscar(id)
      if (!actual) return
      poner({ ...actual, ...cambio, modificada: new Date().toISOString() })
      // Con un conflicto abierto se espera la decisión: reintentar no guardaría nada y haría
      // parpadear el aviso.
      if (estado.escrituras[id] !== 'conflicto') void escribir(id)
    },

    reintentar(id: string): void {
      void escribir(id)
    },

    /** Resuelve un conflicto quedándose con lo que hay en esta pestaña o con lo guardado. */
    async resolverConflicto(id: string, quedarse: 'esta' | 'guardada'): Promise<void> {
      const mia = buscar(id)
      if (quedarse === 'esta' && mia) await base.imponer([mia])
      marcar(id, null)
      await releer()
    },

    async borrar(id: string): Promise<void> {
      const borrada = buscar(id)
      if (!borrada) return
      // Primero en memoria: así ninguna escritura en cola la vuelve a crear. Hasta que el
      // navegador termine, una relectura todavía la encuentra y hay que saltársela.
      enBorrado.add(id)
      quitar(id)
      try {
        await base.borrar(id)
        cambiosEnDisco += 1
      } catch (fallo) {
        poner(borrada)
        throw fallo
      } finally {
        enBorrado.delete(id)
      }
    },

    /** Agrega o reemplaza las evaluaciones que llegan de una copia de seguridad. */
    async importar(
      evaluaciones: readonly EvaluacionGuardada[],
      copia: { creada: string; contenido: readonly EvaluacionGuardada[] },
    ): Promise<void> {
      await base.imponer(evaluaciones)
      await releer()
      const { fecha, copiadas } = estado.copia
      const iguales = copia.contenido.filter(
        ({ id, modificada }) => buscar(id)?.modificada === modificada,
      )
      const ultima = {
        fecha: fecha !== null && fecha > copia.creada ? fecha : copia.creada,
        copiadas: { ...copiadas, ...anotar(iguales) },
      }
      await base.anotarCopia(ultima)
      publicar({ copia: ultima })
    },

    /** Deja constancia de que estas versiones están ya en una copia de seguridad. */
    async anotarCopia(fecha: string, evaluaciones: readonly EvaluacionGuardada[]): Promise<void> {
      const copia = { fecha, copiadas: anotar(evaluaciones) }
      await base.anotarCopia(copia)
      publicar({ copia })
    },
  }
}

export type Tienda = ReturnType<typeof crearTienda>

const anotar = (evaluaciones: readonly EvaluacionGuardada[]): Record<string, string> =>
  Object.fromEntries(evaluaciones.map(({ id, modificada }) => [id, modificada]))

/** Evaluaciones cuya versión actual no está en ninguna copia de seguridad. */
export function sinCopiar({ evaluaciones, copia }: Estado): EvaluacionGuardada[] {
  return evaluaciones.filter(({ id, modificada }) => copia.copiadas[id] !== modificada)
}
