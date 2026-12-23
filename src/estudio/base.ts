import { openDB, type DBSchema, type IDBPDatabase, type IDBPTransaction } from 'idb'
import type { IdRegla } from '../contenido/reglas'
import type { IdSilencio, IdSubprueba } from '../contenido/tipos'
import type { RegistroDelReto as RegistroDeCartas } from '../practica/cartas/comparar'
import type { RegistroDelReto as RegistroDeLaberintos } from '../practica/laberintos/comparar'
import type { Elegidas, Modo } from '../practica/tipos'

/** Lo registrado en un reto, con lo que hace falta para volver a compararlo. */
export type RetoHecho =
  | { subprueba: 'laberintos'; registro: RegistroDeLaberintos; tolerancia: number }
  /** `tardo`: segundos reales de quien practica. */
  | { subprueba: 'cartas'; registro: RegistroDeCartas; tardo: number }

/** Una vez que se practicó algo. */
export interface Intento {
  id: string
  /** `null` al repasar reglas de varias. */
  subprueba: IdSubprueba | null
  /** `null` al preparar la mesa y al repasar reglas sueltas. */
  caso: string | null
  nivel: Modo
  /** Momento en que se empezó, en ISO. */
  fecha: string
  /** `false` si se dejó a medias: sus errores cuentan, pero no da el nivel por hecho. */
  terminado: boolean
  /** Reglas que se pusieron a prueba y cuántas veces salió bien y mal cada una. */
  reglas: Partial<Record<IdRegla, { bien: number; mal: number }>>
  /** Por dónde va una práctica guiada sin terminar. */
  pausa?: { paso: number; elegidas: Elegidas }
  reto?: RetoHecho
}

export interface Estudio {
  /** `subprueba/pantalla` → cuándo se dio por leída. */
  vistas: Readonly<Record<string, string>>
  intentos: readonly Intento[]
  /** Huecos del manual para los que se quiere una nota didáctica. */
  pedidas: readonly IdSilencio[]
}

export const SIN_ESTUDIAR: Estudio = { vistas: {}, intentos: [], pedidas: [] }

/** Lo que la tienda de estudio necesita para guardar. Las pruebas usan una en memoria. */
export interface BaseDeEstudio {
  leer(): Promise<Estudio>
  marcarVista(pantalla: string, fecha: string): Promise<void>
  guardarIntento(intento: Intento): Promise<void>
  pedir(silencio: IdSilencio, quiere: boolean): Promise<void>
  vaciar(): Promise<void>
  alCambiar(avisar: () => void): void
}

/** Aparte de `banfe2-evaluaciones`: la práctica nunca se mezcla con las evaluaciones. */
const NOMBRE = 'banfe2-estudio'

interface Esquema extends DBSchema {
  vistas: { key: string; value: string }
  intentos: { key: string; value: Intento }
  pedidas: { key: IdSilencio; value: true }
}

const ALMACENES = ['vistas', 'intentos', 'pedidas'] as const

type Escritura = IDBPTransaction<Esquema, typeof ALMACENES, 'readwrite'>

let conexion: Promise<IDBPDatabase<Esquema>> | null = null

function soltar(): void {
  void conexion?.then((base) => base.close()).catch(() => undefined)
  conexion = null
}

function abrir(): Promise<IDBPDatabase<Esquema>> {
  conexion ??= openDB<Esquema>(NOMBRE, 1, {
    upgrade(base) {
      base.createObjectStore('vistas')
      base.createObjectStore('intentos', { keyPath: 'id' })
      base.createObjectStore('pedidas')
    },
    blocking: soltar,
    terminated: soltar,
  }).catch((fallo: unknown) => {
    conexion = null
    throw fallo
  })
  return conexion
}

export function abrirBaseDeEstudio(): BaseDeEstudio {
  const canal = new BroadcastChannel(NOMBRE)

  /** Confirma sin esperar respuesta: así se guarda aunque la pestaña se cierre enseguida. */
  async function escribir(
    hacer: (almacen: Escritura['objectStore']) => Promise<unknown>,
  ): Promise<void> {
    const escritura = (await abrir()).transaction(ALMACENES, 'readwrite')
    const hecho = hacer((nombre) => escritura.objectStore(nombre))
    escritura.commit()
    await Promise.all([hecho, escritura.done])
    canal.postMessage('cambio')
  }

  return {
    async leer() {
      const lectura = (await abrir()).transaction(ALMACENES)
      const vistas = lectura.objectStore('vistas')
      const [pantallas, fechas, intentos, pedidas] = await Promise.all([
        vistas.getAllKeys(),
        vistas.getAll(),
        lectura.objectStore('intentos').getAll(),
        lectura.objectStore('pedidas').getAllKeys(),
      ])
      return {
        vistas: Object.fromEntries(pantallas.map((pantalla, i) => [pantalla, fechas[i]!])),
        intentos,
        pedidas,
      }
    },

    marcarVista: (pantalla, fecha) =>
      escribir((almacen) => almacen('vistas').put(fecha, pantalla)),

    guardarIntento: (intento) => escribir((almacen) => almacen('intentos').put(intento)),

    pedir: (silencio, quiere) =>
      escribir((almacen) =>
        quiere ? almacen('pedidas').put(true, silencio) : almacen('pedidas').delete(silencio),
      ),

    vaciar: () =>
      escribir((almacen) => Promise.all(ALMACENES.map((nombre) => almacen(nombre).clear()))),

    alCambiar(avisar) {
      canal.addEventListener('message', avisar)
    },
  }
}
