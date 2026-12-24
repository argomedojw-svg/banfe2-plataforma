import { describe, expect, it } from 'vitest'
import type { IdSubprueba } from '../src/contenido/tipos'
import { FICHAS } from '../src/contenido/fichas'
import type { IdRegla } from '../src/contenido/reglas'
import { CAPITULOS, LECCIONES } from '../src/contenido/teoria'
import {
  SIN_ESTUDIAR,
  type BaseDeEstudio,
  type Estudio,
  type Intento,
  type RetoHecho,
} from '../src/estudio/base'
import type { Marcador } from '../src/estudio/laboratorio'
import {
  claveDeLeccion,
  claveDePantalla,
  pendienteDe,
  porRepetir,
  progresoDe,
  progresoDeCapitulo,
  reglasDeComparacion,
  ultimoReto,
} from '../src/estudio/progreso'
import { siguientePaso } from '../src/estudio/ruta'
import { crearTiendaDeEstudio } from '../src/estudio/tienda'
import { subpruebasDe } from '../src/practica/laboratorio/clave'
import { SIN_RESPONDER } from '../src/practica/laboratorio/corregir'
import { PREGUNTAS } from '../src/practica/preguntas'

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

  it('una carta mal anotada por dos motivos cuenta en las dos reglas', () => {
    const diferencia = {
      regla: 'cartas.coincidencias',
      tambien: ['cartas.respuesta'],
      ...{ donde: '', tuyo: '', correcto: '', porque: '' },
    } as const
    expect(reglasDeComparacion({ diferencias: [diferencia], aciertos: {} })).toEqual({
      'cartas.coincidencias': { bien: 0, mal: 1 },
      'cartas.respuesta': { bien: 0, mal: 1 },
    })
  })
})

describe('volver a lo que se dejó', () => {
  it('retoma la última práctica guiada solo si quedó a medias y ya había avanzado', () => {
    const aMedias = intento({ terminado: false, pausa: { paso: 7, elegidas: {} } })
    expect(pendienteDe({ intentos: [aMedias] }, 'laberintos', 'mateo')).toBe(aMedias)
    expect(pendienteDe({ intentos: [aMedias] }, 'laberintos', 'elvira')).toBeNull()
    const despues = intento({ terminado: true, pausa: { paso: 7, elegidas: {} } })
    expect(pendienteDe({ intentos: [aMedias, despues] }, 'laberintos', 'mateo')).toBeNull()
    const sinAvanzar = intento({ terminado: false })
    expect(pendienteDe({ intentos: [sinAvanzar] }, 'laberintos', 'mateo')).toBeNull()
  })

  it('encuentra el último reto con su registro', () => {
    const reto = { subprueba: 'laberintos', registro: {} as never, tolerancia: 2 } as const
    const primero = intento({ nivel: 'reto', reto })
    const segundo = intento({ nivel: 'reto', reto })
    const intentos = [segundo, primero, intento({ nivel: 'demostracion' })]
    expect(ultimoReto({ intentos }, 'laberintos', 'mateo')).toBe(segundo)
    expect(ultimoReto({ intentos }, 'cartas', 'diego')).toBeUndefined()
  })
})

describe('progreso y ruta', () => {
  const TODAS = Object.keys(FICHAS) as IdSubprueba[]
  const leidas = (...subpruebas: IdSubprueba[]) =>
    Object.fromEntries(
      subpruebas.flatMap((subprueba) =>
        FICHAS[subprueba].pantallas.map(({ id }) => [claveDePantalla(subprueba, id), 'hoy']),
      ),
    )

  const capitulosLeidos = (...numeros: number[]) =>
    Object.fromEntries(
      LECCIONES.filter(({ capitulo }) => numeros.includes(capitulo.numero)).map(({ leccion }) => [
        claveDeLeccion(leccion.id),
        'hoy',
      ]),
    )
  /** Con los capítulos 1 y 2 leídos, la ruta entra en las subpruebas. */
  const DE_ENTRADA = capitulosLeidos(1, 2)

  it('empieza por la primera lección, y tras dos capítulos entra en Laberintos', () => {
    expect(siguientePaso(SIN_ESTUDIAR)).toMatchObject({
      tipo: 'leccion',
      capitulo: { numero: 1 },
      leccion: { id: 'lobulos-frontales' },
    })
    expect(siguientePaso(con({ vistas: capitulosLeidos(1) }))).toMatchObject({
      tipo: 'leccion',
      leccion: { id: 'tres-areas' },
    })
    expect(siguientePaso(con({ vistas: DE_ENTRADA }))).toMatchObject({
      tipo: 'leer',
      subprueba: 'laberintos',
      pantalla: { id: 'mide' },
    })
    const [primero] = CAPITULOS
    const vistas = { [claveDeLeccion('regiones')]: 'hoy' }
    expect(progresoDeCapitulo(con({ vistas }), primero!)).toEqual({ hechas: 1, total: 8 })
    expect(progresoDe(SIN_ESTUDIAR, 'laberintos')).toEqual({
      teoria: { hechas: 0, total: 2 },
      consigna: { hechas: 0, total: 2 },
      calificacion: { hechas: 0, total: 4 },
      practica: { hechas: 0, total: 3 },
    })
  })

  it('tras la ficha, los niveles; después la subprueba siguiente', () => {
    const vistas = { ...DE_ENTRADA, ...leidas('laberintos') }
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
      subprueba: TODAS[1],
    })
  })

  it('tras las quince, los capítulos 3 y 4; después lo que falló y lo que las junta', () => {
    const intentos = TODAS.flatMap((subprueba) =>
      (['demostracion', 'guiada', 'reto'] as const).map((nivel) => intento({ subprueba, nivel })),
    )
    const sinElFinal = { ...DE_ENTRADA, ...leidas(...TODAS) }
    expect(siguientePaso(con({ vistas: sinElFinal, intentos }))).toMatchObject({
      tipo: 'leccion',
      capitulo: { numero: 3 },
    })
    const vistas = { ...sinElFinal, ...capitulosLeidos(3, 4) }
    const falla = intento({ reglas: { [mitad]: { bien: 0, mal: 1 } } })
    expect(siguientePaso(con({ vistas, intentos: [...intentos, falla] }))).toMatchObject({
      tipo: 'repetir',
      repetir: { regla: mitad },
    })

    const contestadas = (preguntas: typeof PREGUNTAS) =>
      intento({
        subprueba: null,
        caso: null,
        nivel: 'preguntas',
        preguntas: Object.fromEntries(
          preguntas.map(({ id }) => [id, { bien: true, seguridad: 'segura' as const }]),
        ),
      })
    const casiTodas = [...intentos, contestadas(PREGUNTAS.slice(2))]
    expect(siguientePaso(con({ vistas, intentos: casiTodas }))).toEqual({
      tipo: 'preguntas',
      quedan: 2,
    })

    // Un protocolo a medias no cuenta; al corregirlo, sí.
    const laboratorio = { alcance: 'PFA', respuestas: SIN_RESPONDER } as const
    const deLaboratorio = { subprueba: null, caso: '6-7.1', nivel: 'laboratorio' } as const
    const conPreguntas = [...intentos, contestadas(PREGUNTAS)]
    const aMedias = intento({ ...deLaboratorio, terminado: false, laboratorio })
    expect(siguientePaso(con({ vistas, intentos: [...conPreguntas, aMedias] }))).toEqual({
      tipo: 'laboratorio',
    })
    const marcador = { conteo: { bien: 5, mal: 0 } } as unknown as Marcador
    const corregido = intento({ ...deLaboratorio, laboratorio: { ...laboratorio, marcador } })

    const simulacro = subpruebasDe('6-7').map((subprueba) =>
      intento({ subprueba, caso: '6-7.1', nivel: 'reto', reto: { subprueba } as RetoHecho }),
    )
    const casi = [...conPreguntas, corregido, ...simulacro.slice(1)]
    expect(siguientePaso(con({ vistas, intentos: casi }))).toEqual({ tipo: 'simulacro' })
    expect(siguientePaso(con({ vistas, intentos: [...casi, simulacro[0]!] }))).toBeNull()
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
      guardarTarjeta: async (id, repaso) => {
        guardado = { ...guardado, tarjetas: { ...guardado.tarjetas, [id]: repaso } }
      },
      vaciar: async () => {
        guardado = SIN_ESTUDIAR
      },
      alCambiar: () => undefined,
    }
    return { base, disco: () => guardado, romper: (rota: boolean) => (falla = rota) }
  }

  it('escribe lo leído y lo practicado', async () => {
    const { base, disco } = enMemoria()
    const tienda = crearTiendaDeEstudio(base)
    await tienda.iniciar()
    tienda.marcarVista('laberintos/mide')
    const uno = intento({ terminado: false })
    tienda.anotar(uno)
    tienda.anotar({ ...uno, terminado: true })
    await expect.poll(() => disco().intentos).toEqual([{ ...uno, terminado: true }])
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
