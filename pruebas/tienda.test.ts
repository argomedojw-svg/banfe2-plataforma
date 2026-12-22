import { beforeEach, describe, expect, it } from 'vitest'
import { SIN_COPIA, type Base, type UltimaCopia } from '../src/almacen/base'
import { crearEvaluacion, type EvaluacionGuardada } from '../src/almacen/evaluacion'
import { crearTienda, sinCopiar, type Tienda } from '../src/almacen/tienda'

const nueva = (persona = 'P-001') =>
  crearEvaluacion({ persona, fecha: '2026-12-22', nacimiento: null, edad: 30, escolaridad: 12 })

/** Una base en memoria que comparten varias pestañas. `freno` retiene las escrituras. */
class Disco {
  readonly evaluaciones = new Map<string, EvaluacionGuardada>()
  copia: UltimaCopia = SIN_COPIA
  escrituras = 0
  freno: Promise<void> = Promise.resolve()
  fallo: Error | null = null
  private readonly pestanas = new Map<Base, () => void>()

  abrir(): Base {
    const anunciar = () => {
      for (const [otra, avisar] of this.pestanas) if (otra !== base) avisar()
    }
    const base: Base = {
      listar: async () => [...this.evaluaciones.values()],
      guardar: async (evaluacion) => {
        await this.freno
        if (this.fallo) throw this.fallo
        const guardada = this.evaluaciones.get(evaluacion.id)
        if ((guardada?.revision ?? 0) !== evaluacion.revision) return null
        this.escrituras += 1
        const revision = evaluacion.revision + 1
        this.evaluaciones.set(evaluacion.id, { ...evaluacion, revision })
        anunciar()
        return revision
      },
      imponer: async (lista) => {
        for (const evaluacion of lista) {
          const guardada = this.evaluaciones.get(evaluacion.id)
          const revision = Math.max(guardada?.revision ?? 0, evaluacion.revision) + 1
          this.evaluaciones.set(evaluacion.id, { ...evaluacion, revision })
        }
        anunciar()
      },
      borrar: async (id) => {
        await this.freno
        if (this.fallo) throw this.fallo
        this.evaluaciones.delete(id)
        anunciar()
      },
      leerCopia: async () => this.copia,
      anotarCopia: async (copia) => {
        this.copia = copia
        anunciar()
      },
      alCambiar: (avisar) => void this.pestanas.set(base, avisar),
    }
    return base
  }

  /** Retiene lo que se escriba hasta llamar a la función que devuelve. */
  frenar(): () => void {
    let soltar = () => {}
    this.freno = new Promise((resolver) => (soltar = resolver))
    return soltar
  }
}

const reposo = () => new Promise<void>((resolver) => setTimeout(resolver, 5))

let disco: Disco
let tienda: Tienda

async function abrirTienda(): Promise<Tienda> {
  const abierta = crearTienda(disco.abrir())
  await abierta.iniciar()
  return abierta
}

beforeEach(async () => {
  disco = new Disco()
  tienda = await abrirTienda()
})

const unica = (de: Tienda = tienda) => de.leer().evaluaciones[0]
const personas = (de: Tienda) => de.leer().evaluaciones.map(({ persona }) => persona)

describe('guardar', () => {
  it('escribe cada cambio y sube la revisión', async () => {
    const evaluacion = nueva()
    tienda.agregar(evaluacion)
    tienda.cambiar(evaluacion.id, { naturales: { suma_tiempo: 40 } })
    expect(tienda.leer().escrituras).toEqual({ [evaluacion.id]: 'guardando' })
    await reposo()
    expect(tienda.leer().escrituras).toEqual({})
    expect(disco.evaluaciones.get(evaluacion.id)).toMatchObject({ naturales: { suma_tiempo: 40 } })
    expect(unica()).toEqual(disco.evaluaciones.get(evaluacion.id))
  })

  it('mientras escribe, junta los cambios y guarda solo el último', async () => {
    const { id } = nueva()
    tienda.agregar({ ...nueva(), id })
    await reposo()
    const soltar = disco.frenar()
    for (const n of [1, 2, 3, 4]) tienda.cambiar(id, { naturales: { suma_tiempo: n } })
    expect(unica()?.naturales.suma_tiempo).toBe(4)
    soltar()
    await reposo()
    expect(disco.escrituras).toBe(3)
    expect(disco.evaluaciones.get(id)?.naturales.suma_tiempo).toBe(4)
  })

  it('si no se puede escribir, conserva el cambio, lo dice y deja reintentar', async () => {
    const { id } = nueva()
    disco.fallo = new Error('Sin espacio')
    tienda.agregar({ ...nueva(), id })
    await reposo()
    expect(tienda.leer().escrituras[id]).toEqual({ fallo: 'Sin espacio' })
    expect(unica()?.id).toBe(id)

    disco.fallo = null
    tienda.reintentar(id)
    await reposo()
    expect(tienda.leer().escrituras).toEqual({})
    expect(disco.evaluaciones.has(id)).toBe(true)
  })
})

describe('dos pestañas', () => {
  it('lo que guarda una aparece en la otra', async () => {
    const otra = await abrirTienda()
    tienda.agregar(nueva())
    await reposo()
    expect(unica(otra)).toEqual(unica())
  })

  it('si las dos cambian lo mismo, no pisa nada y pregunta', async () => {
    tienda.agregar(nueva())
    await reposo()
    const otra = await abrirTienda()
    const id = unica()?.id ?? ''

    const soltar = disco.frenar()
    tienda.cambiar(id, { edad: 31 })
    otra.cambiar(id, { edad: 32 })
    soltar()
    await reposo()
    expect(disco.evaluaciones.get(id)?.edad).toBe(31)
    expect(otra.leer().escrituras[id]).toBe('conflicto')
    expect(unica(otra)?.edad).toBe(32)

    // Seguir editando no borra la otra versión sin querer ni quita el aviso.
    otra.cambiar(id, { escolaridad: 9 })
    expect(otra.leer().escrituras[id]).toBe('conflicto')
    await reposo()
    expect(disco.evaluaciones.get(id)?.edad).toBe(31)

    await otra.resolverConflicto(id, 'esta')
    expect(disco.evaluaciones.get(id)).toMatchObject({ edad: 32, escolaridad: 9 })
    await reposo()
    expect(unica()?.edad).toBe(32)
    expect(otra.leer().escrituras).toEqual({})
  })

  it('un conflicto también se resuelve con lo guardado', async () => {
    tienda.agregar(nueva())
    await reposo()
    const otra = await abrirTienda()
    const id = unica()?.id ?? ''
    const soltar = disco.frenar()
    tienda.cambiar(id, { edad: 31 })
    otra.cambiar(id, { edad: 32 })
    soltar()
    await reposo()
    await otra.resolverConflicto(id, 'guardada')
    expect(unica(otra)?.edad).toBe(31)
  })

  it('si la otra pestaña la borró, avisa y deja recuperarla', async () => {
    tienda.agregar(nueva())
    await reposo()
    const id = unica()?.id ?? ''
    const otra = await abrirTienda()
    const soltar = disco.frenar()
    const borrado = tienda.borrar(id)
    otra.cambiar(id, { edad: 40 })
    soltar()
    await borrado
    await reposo()
    expect(otra.leer().escrituras[id]).toBe('conflicto')
    await otra.resolverConflicto(id, 'esta')
    expect(disco.evaluaciones.get(id)?.edad).toBe(40)
  })
})

describe('borrar', () => {
  it('una escritura en cola no la vuelve a crear', async () => {
    tienda.agregar(nueva())
    await reposo()
    const id = unica()?.id ?? ''
    const soltar = disco.frenar()
    tienda.cambiar(id, { edad: 50 })
    const borrado = tienda.borrar(id)
    soltar()
    await borrado
    await reposo()
    expect(disco.evaluaciones.size).toBe(0)
    expect(tienda.leer()).toMatchObject({ evaluaciones: [], escrituras: {} })
  })

  it('mientras se borra, una relectura no la trae de vuelta', async () => {
    tienda.agregar(nueva('P-001'))
    await reposo()
    const otra = await abrirTienda()
    const soltar = disco.frenar()
    const borrado = tienda.borrar(unica()?.id ?? '')
    const enCopia = [nueva('P-002')]
    await otra.importar(enCopia, { creada: '2026-12-20T00:00:00.000Z', contenido: enCopia })
    await reposo()
    expect(personas(tienda)).toEqual(['P-002'])
    soltar()
    await borrado
    await reposo()
    expect(personas(tienda)).toEqual(['P-002'])
    expect(disco.evaluaciones.size).toBe(1)
  })

  it('una lectura empezada antes de borrarla no la deja a la vista', async () => {
    const base = disco.abrir()
    let soltar: (() => void) | null = null
    let lenta = false
    const una = crearTienda({
      ...base,
      async listar() {
        const leidas = await base.listar()
        if (lenta) await new Promise<void>((resolver) => (soltar = resolver))
        return leidas
      },
    })
    await una.iniciar()
    una.agregar(nueva('P-001'))
    await reposo()

    lenta = true
    tienda.agregar(nueva('P-002'))
    await reposo()
    lenta = false
    await una.borrar(una.leer().evaluaciones.find(({ persona }) => persona === 'P-001')?.id ?? '')
    ;(soltar as (() => void) | null)?.()
    await reposo()
    expect(personas(una)).toEqual(['P-002'])
  })

  it('si otra pestaña la recupera, vuelve a aparecer', async () => {
    const enCopia = [nueva()]
    tienda.agregar(enCopia[0] as EvaluacionGuardada)
    await reposo()
    const otra = await abrirTienda()
    await tienda.borrar(unica()?.id ?? '')
    await reposo()
    expect(personas(otra)).toEqual([])
    await otra.importar(enCopia, { creada: '2026-12-20T00:00:00.000Z', contenido: enCopia })
    await reposo()
    expect(personas(tienda)).toEqual(['P-001'])
  })

  it('si no se puede borrar, sigue en la lista', async () => {
    tienda.agregar(nueva())
    await reposo()
    disco.fallo = new Error('Bloqueada')
    await expect(tienda.borrar(unica()?.id ?? '')).rejects.toThrow('Bloqueada')
    expect(tienda.leer().evaluaciones).toHaveLength(1)
  })
})

describe('recordatorio de copia', () => {
  it('cuenta solo lo que cambió desde la última copia', async () => {
    tienda.agregar(nueva('P-001'))
    tienda.agregar(nueva('P-002'))
    await reposo()
    expect(sinCopiar(tienda.leer())).toHaveLength(2)

    await tienda.anotarCopia('2026-12-22T10:00:00.000Z', tienda.leer().evaluaciones)
    expect(sinCopiar(tienda.leer())).toEqual([])

    await reposo()
    tienda.cambiar(unica()?.id ?? '', { edad: 41 })
    await reposo()
    expect(sinCopiar(tienda.leer())).toHaveLength(1)
  })

  it('lo que llega de una copia no pide otra', async () => {
    const enCopia = [nueva('P-001'), nueva('P-002')]
    await tienda.importar(enCopia, { creada: '2026-12-20T00:00:00.000Z', contenido: enCopia })
    expect(tienda.leer().evaluaciones).toHaveLength(2)
    expect(sinCopiar(tienda.leer())).toEqual([])
    expect(tienda.leer().copia.fecha).toBe('2026-12-20T00:00:00.000Z')
  })

  it('una evaluación borrada se puede recuperar de la copia', async () => {
    const enCopia = [nueva()]
    const copia = { creada: '2026-12-20T00:00:00.000Z', contenido: enCopia }
    await tienda.importar(enCopia, copia)
    await tienda.borrar(enCopia[0]?.id ?? '')
    expect(tienda.leer().evaluaciones).toEqual([])
    await tienda.importar(enCopia, copia)
    expect(tienda.leer().evaluaciones).toHaveLength(1)
  })
})

it('si el navegador no deja abrir el almacén, lo dice', async () => {
  const base = disco.abrir()
  const rota = crearTienda({ ...base, listar: () => Promise.reject(new Error('Denegado')) })
  await rota.iniciar()
  expect(rota.leer().carga).toEqual({ fallo: 'Denegado' })
})
