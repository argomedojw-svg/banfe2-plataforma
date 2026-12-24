import { openDB, type DBSchema, type IDBPDatabase, type IDBPTransaction } from 'idb'
import type { IdRegla } from '../contenido/reglas'
import type { IdSubprueba } from '../contenido/tipos'
import type { RegistroDelReto as RegistroDeCartas } from '../practica/cartas/comparar'
import type { RegistroDelReto as RegistroDeLaberintos } from '../practica/laberintos/comparar'
import type { HojaConTotales, RegistroEnVivo } from '../practica/reto'
import type { Elegidas, Modo } from '../practica/tipos'
import type { Laboratorio } from './laboratorio'
import type { RespuestaDada } from './preguntas'
import type { Repaso } from './tarjetas'

/** Lo registrado en un reto, con lo que hace falta para volver a compararlo. */
export type RetoHecho =
  | { subprueba: 'laberintos'; registro: RegistroDeLaberintos; tolerancia: number }
  /** `tardo`: segundos reales de quien practica. */
  | { subprueba: 'cartas'; registro: RegistroDeCartas; tardo: number }
  /** Las demás comparten el mismo reto en vivo; lo que cambia es su hoja. */
  | {
      subprueba: Exclude<IdSubprueba, 'laberintos' | 'cartas'>
      registro: RegistroEnVivo<HojaConTotales>
      tolerancia: number
    }

/** Una vez que se practicó algo. */
export interface Intento {
  id: string
  /** `null` al repasar reglas de varias y en el laboratorio. */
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
  /** En una sesión de preguntas, lo que se contestó a cada una, por su `id`. */
  preguntas?: Readonly<Record<string, RespuestaDada>>
  /** En el laboratorio, `caso` es la persona inventada y esto, lo que se calificó de ella. */
  laboratorio?: Laboratorio
}

export interface Estudio {
  /** `subprueba/pantalla` → cuándo se dio por leída. */
  vistas: Readonly<Record<string, string>>
  intentos: readonly Intento[]
  /** Cómo va cada tarjeta de repaso que ya se vio, por su `id`. */
  tarjetas: Readonly<Record<string, Repaso>>
}

export const SIN_ESTUDIAR: Estudio = { vistas: {}, intentos: [], tarjetas: {} }

/** Lo que la tienda de estudio necesita para guardar. Las pruebas usan una en memoria. */
export interface BaseDeEstudio {
  leer(): Promise<Estudio>
  marcarVista(pantalla: string, fecha: string): Promise<void>
  guardarIntento(intento: Intento): Promise<void>
  guardarTarjeta(id: string, repaso: Repaso): Promise<void>
  vaciar(): Promise<void>
  alCambiar(avisar: () => void): void
}

/** Aparte de `banfe2-evaluaciones`: la práctica nunca se mezcla con las evaluaciones. */
const NOMBRE = 'banfe2-estudio'

interface Esquema extends DBSchema {
  vistas: { key: string; value: string }
  intentos: { key: string; value: Intento }
  tarjetas: { key: string; value: Repaso }
}

const ALMACENES = ['vistas', 'intentos', 'tarjetas'] as const

type Escritura = IDBPTransaction<Esquema, typeof ALMACENES, 'readwrite'>

let conexion: Promise<IDBPDatabase<Esquema>> | null = null

function soltar(): void {
  void conexion?.then((base) => base.close()).catch(() => undefined)
  conexion = null
}

function abrir(): Promise<IDBPDatabase<Esquema>> {
  conexion ??= openDB<Esquema>(NOMBRE, 3, {
    upgrade(base, anterior) {
      if (anterior < 1) {
        base.createObjectStore('vistas')
        base.createObjectStore('intentos', { keyPath: 'id' })
      }
      // La versión 1 guardaba qué notas didácticas se pedían. Ya están todas escritas.
      if (anterior === 1) (base as IDBPDatabase<unknown>).deleteObjectStore('pedidas')
      if (anterior < 3) base.createObjectStore('tarjetas')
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
      const tarjetas = lectura.objectStore('tarjetas')
      const [pantallas, fechas, intentos, ids, repasos] = await Promise.all([
        vistas.getAllKeys(),
        vistas.getAll(),
        lectura.objectStore('intentos').getAll(),
        tarjetas.getAllKeys(),
        tarjetas.getAll(),
      ])
      return {
        vistas: Object.fromEntries(pantallas.map((pantalla, i) => [pantalla, fechas[i]!])),
        intentos,
        tarjetas: Object.fromEntries(ids.map((id, i) => [id, repasos[i]!])),
      }
    },

    marcarVista: (pantalla, fecha) =>
      escribir((almacen) => almacen('vistas').put(fecha, pantalla)),

    guardarIntento: (intento) => escribir((almacen) => almacen('intentos').put(intento)),

    guardarTarjeta: (id, repaso) => escribir((almacen) => almacen('tarjetas').put(repaso, id)),

    vaciar: () =>
      escribir((almacen) => Promise.all(ALMACENES.map((nombre) => almacen(nombre).clear()))),

    alCambiar(avisar) {
      canal.addEventListener('message', avisar)
    },
  }
}
