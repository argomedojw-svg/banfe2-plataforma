import { describe, expect, it } from 'vitest'
import { contarCartas } from '../src/motor'
import { codigoDe, grupoDe } from '../src/practica/codigos'
import { CASOS_DE_CARTAS, type CasoDeCartas } from '../src/practica/cartas/casos'
import {
  compararCartas,
  contarHoja,
  type FilaDelReto,
  type RegistroDelReto,
} from '../src/practica/cartas/comparar'
import { elegidasPorDefecto, pieDe } from '../src/practica/cartas/guion'
import { FILA_VACIA, marcasDe, revisarMarcas } from '../src/practica/cartas/marcas'
import type { ClaseDeError, Criterio } from '../src/motor'

const caso = (id: string): CasoDeCartas => CASOS_DE_CARTAS.find((uno) => uno.id === id)!

/** Cartas que no son acierto, con sus clases: `5:diferida(3)`. */
const errores = ({ jugadas }: CasoDeCartas) =>
  jugadas
    .filter(({ acierto }) => acierto === null)
    .map(
      ({ numero, clases }) =>
        `${numero}:${clases.map(({ clase, desde }) => (desde ? `${clase}(${desde})` : clase)).join('+')}`,
    )

describe('claves de los casos', () => {
  it('Andrea: descubre cada criterio y no persevera', () => {
    const uno = caso('andrea')
    expect(contarCartas(uno.jugadas)).toEqual({
      aciertos: 57,
      errores: 7,
      perseveraciones: 0,
      diferidas: 0,
      mantenimiento: 0,
      porDecidir: [],
    })
    expect(uno.jugadas.at(-1)!.segundo).toBe(uno.segundos)
    // En su grupo, 0 errores de mantenimiento es el código más alto que hay: 3.
    expect(codigoDe(grupoDe(uno.persona), 'cartas_mantenimiento', 0)).toBe(3)
  })

  it('Diego: diez aciertos no seguidos, perseveraciones inmediatas y diferidas', () => {
    const uno = caso('diego')
    expect(errores(uno)).toEqual([
      '1:error',
      '3:diferida(1)',
      '5:diferida(3)',
      '6:perseveracion(5)',
      '10:mantenimiento',
      '16:error',
      '17:perseveracion(16)',
      '18:perseveracion(17)',
      '21:error',
      '25:mantenimiento',
      '31:error',
      '33:diferida(31)',
      '34:error',
      '44:error',
      '45:perseveracion(44)',
      '46:error',
      '47:diferida(45)',
      '58:error',
      '59:perseveracion(58)',
    ])
    expect(uno.jugadas[14]).toMatchObject({ numero: 15, acierto: 10 })
    expect(uno.jugadas[20]!.letras).toEqual(['O'])
    expect(contarCartas(uno.jugadas)).toMatchObject({
      aciertos: 45,
      errores: 8,
      perseveraciones: 5,
      diferidas: 4,
      mantenimiento: 2,
    })
  })

  it('Ramón: dos ensayos con doble clase, y elegir una u otra cambia el código', () => {
    const uno = caso('ramon')
    const { porDecidir } = contarCartas(uno.jugadas)
    expect(porDecidir).toEqual([7, 11])
    expect(uno.jugadas[6]!.clases).toEqual([
      { clase: 'diferida', desde: 3 },
      { clase: 'mantenimiento', desde: null },
    ])
    expect(uno.jugadas[10]!.clases).toEqual([
      { clase: 'perseveracion', desde: 10 },
      { clase: 'diferida', desde: 9 },
    ])
    // La carta 52 repite un criterio equivocado de la 47: cinco después ya no es diferida.
    expect(uno.jugadas[46]).toMatchObject({ numero: 47, tachadas: ['N'] })
    expect(uno.jugadas[51]).toMatchObject({ numero: 52, tachadas: ['C', 'N'] })
    expect(uno.jugadas[51]!.clases).toEqual([{ clase: 'mantenimiento', desde: null }])

    const conMantenimiento = pieDe(uno, elegidasPorDefecto(uno))
    const conDiferida = pieDe(uno, { ...elegidasPorDefecto(uno), 7: 'diferida' })
    expect(conMantenimiento).toMatchObject({ aciertos: 34, perseveraciones: 7, mantenimiento: 3 })
    expect(conDiferida).toMatchObject({ diferidas: 4, mantenimiento: 2 })
    const grupo = grupoDe(uno.persona)
    expect(codigoDe(grupo, 'cartas_mantenimiento', 3)).toBe(2)
    expect(codigoDe(grupo, 'cartas_mantenimiento', 2)).toBe(3)
  })

  it('Ramón: se suspende a los diez minutos con las cartas puestas', () => {
    const uno = caso('ramon')
    expect(uno).toMatchObject({ suspendida: true, segundos: 600 })
    expect(uno.jugadas).toHaveLength(52)
    expect(uno.jugadas.at(-1)!.segundo).toBeLessThan(600)
  })

  it('cada incidente ocurre donde dice: tras un acierto o tras un error', () => {
    for (const { jugadas, incidentes } of CASOS_DE_CARTAS) {
      for (const { tras, titulo } of incidentes) {
        const acerto = jugadas[tras - 1]!.acierto !== null
        expect(acerto, titulo).toBe(titulo === 'Pide confirmación')
      }
    }
  })
})

describe('corrección de una fila', () => {
  const ensayo = { letras: ['C', 'F'] as const, criterio: 'C' as Criterio, abreSerie: false }
  const reglas = (...datos: Parameters<typeof revisarMarcas>) =>
    revisarMarcas(...datos).map(({ regla }) => regla)

  it('da por buena la fila correcta', () => {
    const { marcas, respuesta } = marcasDe(['C', 'F'], 'C', false)
    expect(marcas.signos).toEqual({ C: 'diagonal', F: 'subrayado' })
    expect(revisarMarcas(ensayo, marcas, respuesta)).toEqual([])
  })

  it('nota la coincidencia que falta y la que sobra', () => {
    expect(reglas(ensayo, { circulo: null, signos: { C: 'diagonal' } }, 'nada')).toEqual([
      'cartas.coincidencias',
    ])
    expect(
      reglas(
        ensayo,
        { circulo: null, signos: { C: 'diagonal', F: 'subrayado', N: 'subrayado' } },
        'nada',
      ),
    ).toEqual(['cartas.coincidencias'])
  })

  it('nota el criterio que ya cambió, el círculo y la respuesta', () => {
    expect(
      reglas({ ...ensayo, criterio: 'N' }, { circulo: null, signos: { C: 'diagonal', F: 'subrayado' } }, 'nada'),
    ).toEqual(['cartas.cambio', 'cartas.respuesta'])
    expect(
      reglas({ ...ensayo, abreSerie: true }, { circulo: null, signos: { C: 'diagonal', F: 'subrayado' } }, 'nada'),
    ).toEqual(['cartas.circulo'])
    expect(reglas({ ...ensayo, letras: ['O'] }, FILA_VACIA, 'incorrecto')).toEqual(['cartas.otro'])
  })
})

describe('comparación del reto', () => {
  /** El registro perfecto de un caso. */
  function perfecto(uno: CasoDeCartas): RegistroDelReto {
    const filas = uno.jugadas.map(({ letras, criterio, abreSerie }) =>
      marcasDe(letras, criterio, abreSerie),
    )
    const clases = Object.fromEntries(
      uno.jugadas.flatMap(({ numero, clases: unas }) =>
        unas[0] ? [[numero, unas[0].clase] as const] : [],
      ),
    ) as Record<number, ClaseDeError>
    const registro = { filas, clases, pie: pieDe(uno, {}) }
    return { ...registro, pie: { ...contarHoja(registro), tiempo: uno.segundos } }
  }

  it.each(CASOS_DE_CARTAS.map((uno) => [uno.id, uno] as const))(
    '%s: un registro correcto no tiene diferencias',
    (_, uno) => {
      expect(compararCartas(uno, perfecto(uno)).diferencias).toEqual([])
    },
  )

  it('no notar un cambio de criterio es un error, no uno por carta', () => {
    const uno = caso('diego')
    const bueno = perfecto(uno)
    // Sigue con Color desde la carta 16 hasta que encierra la N en la 31.
    const filas = bueno.filas.map((fila, i) =>
      i >= 15 && i < 30 ? marcasDe(uno.jugadas[i]!.letras, 'C', false) : fila,
    )
    const { diferencias } = compararCartas(uno, { ...bueno, filas })
    const deCambio = diferencias.filter(({ regla }) => regla === 'cartas.cambio')
    expect(deCambio).toHaveLength(1)
    expect(deCambio[0]).toMatchObject({
      donde: 'Desde la carta 16',
      tuyo: 'Anotaste con Color',
      correcto: 'El criterio era Forma',
    })
    expect(diferencias.filter(({ regla }) => regla === 'cartas.coincidencias')).toEqual([])
  })

  it('si pasa al criterio nuevo pero olvida el círculo, solo falta el círculo', () => {
    const uno = caso('diego')
    const bueno = perfecto(uno)
    const filas = bueno.filas.map((fila, i) =>
      i === 30 ? { ...fila, marcas: { ...fila.marcas, circulo: null } } : fila,
    )
    // La carta 31 se anota igual con Forma que con Número salvo por el signo: aquí es claro.
    const reglas = compararCartas(uno, { ...bueno, filas }).diferencias.map(({ regla }) => regla)
    expect(reglas).toEqual(['cartas.circulo'])
  })

  it('una carta mal anotada por dos motivos es una diferencia, pero no un acierto en ninguno', () => {
    const uno = caso('diego')
    const bueno = perfecto(uno)
    // La carta 3 solo coincide en forma. Darla por acierto falla la marca y la respuesta.
    const filas = bueno.filas.map((fila, i) =>
      i === 2 ? { marcas: { circulo: null, signos: { C: 'diagonal' } }, respuesta: 'nada' } : fila,
    ) satisfies readonly FilaDelReto[]
    const antes = compararCartas(uno, bueno).aciertos
    const { diferencias, aciertos } = compararCartas(uno, { ...bueno, filas })
    const [deLaCarta] = diferencias.filter(({ donde }) => donde === 'Carta 3')
    const falladas = [deLaCarta!.regla, ...(deLaCarta!.tambien ?? [])]
    expect(falladas.toSorted()).toEqual(['cartas.coincidencias', 'cartas.respuesta'])
    for (const regla of ['cartas.coincidencias', 'cartas.respuesta'] as const) {
      expect(aciertos[regla]).toBe(antes[regla]! - 1)
    }
  })

  it('cuenta también la casilla de errores, que está impresa en el protocolo', () => {
    const uno = caso('diego')
    const bueno = perfecto(uno)
    const { diferencias } = compararCartas(uno, { ...bueno, pie: { ...bueno.pie, errores: null } })
    expect(diferencias).toMatchObject([
      { regla: 'cartas.conteo', donde: 'Errores', tuyo: 'En blanco', correcto: '8' },
    ])
  })

  it('señala la clase equivocada, la carta de más y el tiempo mal convertido', () => {
    const uno = caso('ramon')
    const bueno = perfecto(uno)
    const registro: RegistroDelReto = {
      filas: [...bueno.filas, marcasDe(['N'], 'F', false)],
      clases: { ...bueno.clases, 8: 'error' },
      pie: { ...bueno.pie, tiempo: 1000 },
    }
    const reglas = compararCartas(uno, registro).diferencias.map(({ regla }) => regla)
    expect(reglas).toContain('cartas.perseveracion')
    expect(reglas).toContain('cartas.limite')
    expect(reglas).toContain('cartas.tiempo')
  })
})
