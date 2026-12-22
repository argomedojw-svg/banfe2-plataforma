import { describe, expect, it } from 'vitest'
import { FICHAS } from '../src/contenido/fichas'
import type { IdRegla } from '../src/contenido/reglas'
import { SIN_ESTUDIAR, type BaseDeEstudio, type Estudio, type Intento } from '../src/estudio/base'
import {
  claveDePantalla,
  porRepetir,
  progresoDe,
  reglasDeComparacion,
  siguientePaso,
} from '../src/estudio/progreso'
import { crearTiendaDeEstudio } from '../src/estudio/tienda'

let cuenta = 0
const intento = (cambio: Partial<Intento>): Intento => ({
  id: `i${(cuenta += 1)}`,
  subprueba: 'laberintos',
  caso: 'mateo',
  nivel: 'guiada',
  fecha: `2026-12-22T10:${String(cuenta).padStart(2, '0')}:00.000Z`,
  terminado: true,
  reglas: {},
  ...cambio,
})
const con = (cambio: Partial<Estudio>): Estudio => ({ ...SIN_ESTUDIAR, ...cambio })
const mitad: IdRegla = 'laberintos.mitad'

describe('errores por repetir', () => {
  it('propone lo que falló la última vez y lo retira al resolverlo', () => {
    const falla = intento({ reglas: { [mitad]: { bien: 1, mal: 2 } } })
    const acierta = intento({ reglas: { [mitad]: { bien: 1, mal: 0 } } })
    const deOtra = intento({ reglas: { 'laberintos.limite': { bien: 1, mal: 0 } } })
    expect(porRepetir(con({ intentos: [falla, deOtra] }))).toEqual([
      { regla: mitad, fallos: 2, aciertos: 1, intento: falla },
    ])
    expect(porRepetir(con({ intentos: [acierta, falla, deOtra] }))).toEqual([])
  })

  it('pone primero lo que más se repite, y cuenta también lo que se dejó a medias', () => {
    const intentos = [
      intento({ reglas: { 'laberintos.toca': { bien: 0, mal: 1 }, [mitad]: { bien: 0, mal: 1 } } }),
      intento({ terminado: false, reglas: { [mitad]: { bien: 0, mal: 1 } } }),
    ]
    expect(porRepetir(con({ intentos })).map(({ regla, fallos }) => [regla, fallos])).toEqual([
      [mitad, 2],
      ['laberintos.toca', 1],
    ])
  })

  it('lee las diferencias de un reto', () => {
    const diferencia = { regla: mitad, donde: '', tuyo: '', correcto: '', porque: '' }
    expect(
      reglasDeComparacion({
        diferencias: [diferencia, diferencia],
        aciertos: { [mitad]: 1, 'laberintos.suma': 2 },
      }),
    ).toEqual({ [mitad]: { bien: 1, mal: 2 }, 'laberintos.suma': { bien: 2, mal: 0 } })
  })
})

describe('progreso y ruta', () => {
  const leidas = (subprueba: 'laberintos' | 'cartas') =>
    Object.fromEntries(
      FICHAS[subprueba].pantallas.map(({ id }) => [claveDePantalla(subprueba, id), 'hoy']),
    )

  it('empieza por la primera pantalla de Laberintos', () => {
    expect(siguientePaso(SIN_ESTUDIAR)).toMatchObject({
      tipo: 'leer',
      subprueba: 'laberintos',
      pantalla: { id: 'mide' },
    })
    expect(progresoDe(SIN_ESTUDIAR, 'laberintos')).toEqual({
      teoria: { hechas: 0, total: 2 },
      consigna: { hechas: 0, total: 2 },
      calificacion: { hechas: 0, total: 4 },
      practica: { hechas: 0, total: 3 },
    })
  })

  it('tras la ficha, los niveles; después la subprueba siguiente', () => {
    const vistas = leidas('laberintos')
    expect(siguientePaso(con({ vistas }))).toEqual({
      tipo: 'practicar',
      subprueba: 'laberintos',
      nivel: 'demostracion',
    })
    const aMedias = intento({ nivel: 'guiada', terminado: false })
    const demostracion = intento({ nivel: 'demostracion' })
    expect(siguientePaso(con({ vistas, intentos: [aMedias, demostracion] }))).toMatchObject({
      tipo: 'practicar',
      nivel: 'guiada',
    })
    const todos = (['demostracion', 'guiada', 'reto'] as const).map((nivel) => intento({ nivel }))
    expect(siguientePaso(con({ vistas, intentos: todos }))).toMatchObject({
      tipo: 'leer',
      subprueba: 'cartas',
    })
  })

  it('con todo hecho propone repetir lo que falló, y si nada falló, nada', () => {
    const vistas = { ...leidas('laberintos'), ...leidas('cartas') }
    const intentos = (['laberintos', 'cartas'] as const).flatMap((subprueba) =>
      (['demostracion', 'guiada', 'reto'] as const).map((nivel) => intento({ subprueba, nivel })),
    )
    expect(siguientePaso(con({ vistas, intentos }))).toBeNull()
    const falla = intento({ reglas: { [mitad]: { bien: 0, mal: 1 } } })
    expect(siguientePaso(con({ vistas, intentos: [...intentos, falla] }))).toMatchObject({
      tipo: 'repetir',
      repetir: { regla: mitad },
    })
  })
})

describe('tienda de estudio', () => {
  function enMemoria() {
    let guardado: Estudio = SIN_ESTUDIAR
    let falla = false
    const base: BaseDeEstudio = {
      leer: async () => guardado,
      marcarVista: async (pantalla, fecha) => {
        if (falla) throw new Error('Sin espacio')
        guardado = { ...guardado, vistas: { ...guardado.vistas, [pantalla]: fecha } }
      },
      guardarIntento: async (uno) => {
        guardado = {
          ...guardado,
          intentos: [...guardado.intentos.filter(({ id }) => id !== uno.id), uno],
        }
      },
      pedir: async (silencio, quiere) => {
        guardado = { ...guardado, pedidas: quiere ? [silencio] : [] }
      },
      vaciar: async () => {
        guardado = SIN_ESTUDIAR
      },
      alCambiar: () => undefined,
    }
    return { base, disco: () => guardado, romper: (rota: boolean) => (falla = rota) }
  }

  it('escribe lo leído, lo practicado y lo pedido', async () => {
    const { base, disco } = enMemoria()
    const tienda = crearTiendaDeEstudio(base)
    await tienda.iniciar()
    tienda.marcarVista('laberintos/mide')
    const uno = intento({ terminado: false })
    tienda.anotar(uno)
    tienda.anotar({ ...uno, terminado: true })
    tienda.pedirNota('cartas.sexta', true)
    await expect.poll(() => disco().pedidas).toEqual(['cartas.sexta'])
    expect(disco().intentos).toEqual([{ ...uno, terminado: true }])
    expect(Object.keys(disco().vistas)).toEqual(['laberintos/mide'])
    tienda.vaciar()
    await expect.poll(disco).toEqual(SIN_ESTUDIAR)
    expect(tienda.leer()).toMatchObject(SIN_ESTUDIAR)
  })

  it('si no se puede guardar, lo avisa y conserva lo hecho', async () => {
    const { base, romper } = enMemoria()
    const tienda = crearTiendaDeEstudio(base)
    await tienda.iniciar()
    romper(true)
    tienda.marcarVista('laberintos/mide')
    await expect.poll(() => tienda.leer().fallo).toBe('Sin espacio')
    expect(tienda.leer().vistas['laberintos/mide']).toBeDefined()
    romper(false)
    tienda.marcarVista('laberintos/quien')
    await expect.poll(() => tienda.leer().fallo).toBeNull()
  })
})
