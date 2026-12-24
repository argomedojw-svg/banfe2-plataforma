import { hoy } from '../ui/textos'
import { SIN_ESTUDIAR, type BaseDeEstudio, type Estudio, type Intento } from './base'
import { repasar, type Recuerdo, type Repaso } from './tarjetas'

export interface EstadoDeEstudio extends Estudio {
  cargado: boolean
  /** Si no se pudo leer o escribir. Lo hecho sigue en memoria hasta cerrar la pestaña. */
  fallo: string | null
}

/** Progreso del estudio en memoria, que se escribe en cuanto cambia. */
export function crearTiendaDeEstudio(base: BaseDeEstudio) {
  let estado: EstadoDeEstudio = { ...SIN_ESTUDIAR, cargado: false, fallo: null }
  const oyentes = new Set<() => void>()
  /** Escrituras sin terminar: lo que se lea mientras tanto puede ser anterior. */
  let enVuelo = 0

  function publicar(cambio: Partial<EstadoDeEstudio>): void {
    estado = { ...estado, ...cambio }
    oyentes.forEach((avisar) => avisar())
  }

  const anotarFallo = (fallo: unknown) =>
    publicar({ cargado: true, fallo: fallo instanceof Error ? fallo.message : String(fallo) })

  async function releer(): Promise<void> {
    const leido = await base.leer()
    if (enVuelo === 0) publicar({ ...leido, cargado: true })
  }

  /** Cambia la memoria enseguida y el disco después. */
  function escribir(cambio: Partial<Estudio>, guardar: () => Promise<void>): void {
    publicar(cambio)
    enVuelo += 1
    void guardar()
      .then(() => {
        if (estado.fallo) publicar({ fallo: null })
      }, anotarFallo)
      .finally(() => {
        enVuelo -= 1
      })
  }

  return {
    leer: (): EstadoDeEstudio => estado,

    suscribir(avisar: () => void): () => void {
      oyentes.add(avisar)
      return () => oyentes.delete(avisar)
    },

    async iniciar(): Promise<void> {
      try {
        base.alCambiar(() => void releer().catch(() => undefined))
        await releer()
      } catch (fallo) {
        anotarFallo(fallo)
      }
    },

    /** Da una pantalla por leída. La primera fecha se conserva. */
    marcarVista(pantalla: string): void {
      if (estado.vistas[pantalla]) return
      const fecha = new Date().toISOString()
      escribir({ vistas: { ...estado.vistas, [pantalla]: fecha } }, () =>
        base.marcarVista(pantalla, fecha),
      )
    },

    /** Guarda un intento, o lo actualiza si ya se estaba guardando. */
    anotar(intento: Intento): void {
      const otros = estado.intentos.filter(({ id }) => id !== intento.id)
      escribir({ intentos: [...otros, intento] }, () => base.guardarIntento(intento))
    },

    /** Anota cómo se recordó una tarjeta y devuelve cuándo vuelve. */
    repasarTarjeta(id: string, recuerdo: Recuerdo): Repaso {
      const repaso = repasar(estado.tarjetas[id], recuerdo, hoy())
      escribir({ tarjetas: { ...estado.tarjetas, [id]: repaso } }, () =>
        base.guardarTarjeta(id, repaso),
      )
      return repaso
    },

    vaciar(): void {
      escribir(SIN_ESTUDIAR, () => base.vaciar())
    },
  }
}

export type TiendaDeEstudio = ReturnType<typeof crearTiendaDeEstudio>
