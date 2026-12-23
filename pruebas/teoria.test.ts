import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { AREAS, areasDe, puntuacionesDe, puntuacionesEn } from '../src/contenido/areas'
import { CITAS_DE_TEORIA } from '../src/contenido/citas/teoria'
import { CON_FICHA } from '../src/contenido/fichas'
import { SILENCIOS_GENERALES } from '../src/contenido/silencios/general'
import { CAPITULOS, LECCIONES, leccionDe } from '../src/contenido/teoria'
import { alcanceDe, RECORTES } from '../src/contenido/teoria/edades'
import { MAPA_CONCEPTUAL } from '../src/contenido/teoria/mapa'
import type { BloqueDeTeoria } from '../src/contenido/tipos'
import { DATOS, filaDeTablaA, sensibilidad, VARIABLES, type Columna } from '../src/motor'
import { codificar } from '../src/motor/codificar'
import { DE_CADA_MIL } from '../src/pantallas/aprender/figuras/teoria'
import { casoDelManual, conBaremo, grupo } from './ayudas/evaluaciones'
import { igualar, leerParrafos } from './ayudas/word'

const WORD = 'material/BANFE-2_Manual_Corregido.docx'

const bloquesDe = (id: string): BloqueDeTeoria[] => {
  const situada = leccionDe(id)
  if (!situada) throw new Error(`No existe la lección ${id}`)
  const { bloques, detalle } = situada.leccion
  return [...bloques, ...(detalle?.bloques ?? [])]
}
const TODOS = LECCIONES.flatMap(({ leccion }) => bloquesDe(leccion.id))

/** Lo escrito por esta aplicación en un bloque: ni citas ni títulos de fuentes. */
const textosDe = (bloque: BloqueDeTeoria): string[] => {
  switch (bloque.tipo) {
    case 'resumen':
    case 'nota':
      return [bloque.texto]
    case 'analogia':
      return [bloque.texto, bloque.limite]
    case 'contradiccion':
      return [...bloque.lecturas.map(({ texto }) => texto), bloque.manda]
    case 'datos':
      return bloque.filas.flat()
    case 'columnas':
      return bloque.columnas.flatMap(({ titulo, puntos }) => [titulo, ...puntos])
    case 'figura':
      return [bloque.pie]
    default:
      return []
  }
}
const textoDe = (id: string) => bloquesDe(id).flatMap(textosDe).join('\n')

describe('lecciones', () => {
  it('cuatro capítulos, y cada lección con su identificador', () => {
    expect(CAPITULOS.map(({ numero, lecciones }) => [numero, lecciones.length])).toEqual([
      [1, 8],
      [2, 3],
      [3, 5],
      [4, 10],
    ])
    const ids = LECCIONES.map(({ leccion }) => leccion.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it.each(LECCIONES.map(({ leccion }) => leccion.id))('%s se apoya en alguna fuente', (id) => {
    const conFuente = bloquesDe(id).filter(
      (bloque) =>
        bloque.tipo === 'cita' || bloque.tipo === 'contradiccion' || 'fuente' in bloque,
    )
    expect(conFuente.length).toBeGreaterThan(0)
  })

  it('nada de muros de texto ni de restos de plantilla', () => {
    for (const texto of TODOS.flatMap(textosDe)) {
      expect(texto.length, texto).toBeLessThan(330)
      expect(texto).not.toMatch(/undefined|null|NaN|\$\{| {2}|\s[,;]|\s\.(?!\d)/)
    }
  })

  it('cada concepto difícil de los capítulos 1 a 4 trae su comparación, y todas su límite', () => {
    const comparaciones = TODOS.filter((bloque) => bloque.tipo === 'analogia')
    expect(comparaciones.length).toBeGreaterThanOrEqual(7)
    for (const { limite } of comparaciones) expect(limite.length).toBeGreaterThan(60)
  })

  it('se usan todas las citas y todos los huecos generales', () => {
    const citas = TODOS.flatMap((bloque) => (bloque.tipo === 'cita' ? [bloque.cita] : []))
    expect(new Set(citas)).toEqual(new Set([...citas, ...Object.keys(CITAS_DE_TEORIA)]))
    const huecos = TODOS.flatMap((bloque) => (bloque.tipo === 'silencio' ? [bloque.silencio] : []))
    expect([...new Set(huecos)].sort()).toEqual(Object.keys(SILENCIOS_GENERALES).sort())
  })

  it('enseña las contradicciones que pide la especificación', () => {
    const lecturas = bloquesDe('dos-cifras').flatMap((bloque) =>
      bloque.tipo === 'contradiccion' ? [bloque.lecturas.map(({ texto }) => texto)] : [],
    )
    expect(lecturas).toEqual([
      ['La desviación estándar es 15.', 'La desviación estándar es 10.'],
      ['Alteración severa es «69 o menos».', 'Alteración severa es «menos de 69».'],
    ])
  })
})

describe('las tres áreas', () => {
  it('reparten las 45 puntuaciones, y ninguna se cuenta dos veces', () => {
    const porArea = AREAS.map((area) =>
      CON_FICHA.flatMap((id) => puntuacionesEn(id, area).map(({ variable }) => variable)),
    )
    expect(porArea.map((variables) => variables.length)).toEqual([10, 5, 30])
    expect(new Set(porArea.flat()).size).toBe(45)
    expect(CON_FICHA.flatMap(puntuacionesDe)).toHaveLength(45)
  })

  it('solo tres subpruebas aportan a dos', () => {
    const enDos = CON_FICHA.filter((id) => areasDe(id).length > 1)
    expect(enDos).toEqual(['laberintos', 'cartas', 'semanticas'])
    expect(enDos.map((id) => areasDe(id).map((area) => area.id))).toEqual([
      ['OM', 'DL'],
      ['OM', 'DL'],
      ['PFA', 'DL'],
    ])
  })

  it('el mapa conceptual menciona las quince', () => {
    const enElMapa = MAPA_CONCEPTUAL.flatMap(({ procesos }) =>
      procesos.flatMap(({ subpruebas }) => subpruebas),
    )
    expect(new Set(enElMapa)).toEqual(new Set(CON_FICHA))
  })
})

describe('a quién se aplica cada una', () => {
  it('lo que se recorta en cada grupo es lo que falta en sus tablas', () => {
    const recortadas = Object.fromEntries(
      DATOS.grupos.flatMap(({ id }) => {
        const suyas = CON_FICHA.filter((subprueba) => alcanceDe(subprueba, id) === 'recortada')
        return suyas.length > 0 ? [[id, suyas]] : []
      }),
    )
    const escritas = Object.fromEntries(
      Object.entries(RECORTES).map(([id, recorte]) => [
        id,
        CON_FICHA.filter((subprueba) => subprueba in recorte),
      ]),
    )
    expect(escritas).toEqual(recortadas)
  })

  it('9 subpruebas a los 6 y 7 años, 14 a los 8 y 9, y 15 desde los 10', () => {
    const cuantas = DATOS.grupos.map(
      ({ id }) => CON_FICHA.filter((subprueba) => alcanceDe(subprueba, id) !== 'no').length,
    )
    expect(cuantas).toEqual([9, 14, ...Array.from({ length: 9 }, () => 15)])
    expect(textoDe('dano-temprano')).toContain('nueve de las quince subpruebas')
  })
})

describe('las cifras que citan las lecciones salen del motor', () => {
  const caso = (cambios = {}) => conBaremo(casoDelManual(cambios))
  const valor = (cambios: object, columna: Columna) => {
    const { areas, total } = caso(cambios)
    const { natural, normalizada, niveles } = { ...areas, TOTAL: total }[columna]
    return [natural, normalizada?.tipo === 'exacta' ? normalizada.valor : null, ...niveles]
  }

  it('cuánto mueve un punto natural en cada grupo', () => {
    // Calculado aparte con la primera y la última fila de cada columna de la tabla B. La B-5
    // imprime un «42» donde va el 422: sin corregirlo, su total daría 0.07.
    const aparte: Record<string, number[]> = {
      '6-7': [5.55, 7.17, 0.94, 0.85],
      '8-9': [1.69, 5, 0.62, 0.51],
      '10-11': [1.52, 7.31, 0.86, 0.6],
      '12-13': [2.75, 6.5, 0.87, 0.75],
      '14-15': [3.91, 6, 1.075, 0.84],
      '16-30_esc4-9': [1.89, 5.35, 0.54, 0.46],
      '16-30_esc10-24': [2.97, 5.35, 0.78, 0.6],
      '31-55_esc4-9': [1.53, 6, 0.64, 0.51],
      '31-55_esc10-24': [3, 6.8, 0.79, 0.73],
      '56-65_esc10-24': [1.74, 6.54, 1.17, 0.8],
      '66-80_esc10-24': [3.4, 6.31, 0.98, 0.91],
    }
    for (const g of DATOS.grupos) {
      const valores = (['OM', 'PFA', 'DL', 'TOTAL'] as const).map((c) => sensibilidad(g, c))
      const [om, pfa, dl] = valores as [number, number, number]
      valores.forEach((uno, i) => expect(uno, g.id).toBeCloseTo(aparte[g.id]![i]!, 2))
      // «La prefrontal anterior es la más sensible», en los once.
      expect(pfa).toBeGreaterThan(Math.max(om, dl))
    }
  })

  it('un refrán cambia de nivel la prefrontal anterior', () => {
    expect(valor({}, 'PFA')).toEqual([18, 90, 'Normal'])
    const { naturales } = casoDelManual()
    const unoMenos = { refranes_aciertos: Number(naturales.refranes_aciertos) - 1 }
    expect(valor(unoMenos, 'PFA')).toEqual([17, 83, 'Alteración leve-moderada'])
    expect(textoDe('sensibilidad')).toContain('18 naturales dan 90, normal; 17 dan 83')
  })

  it('los aciertos de Stroop sostienen la orbitomedial', () => {
    const { stroopA_aciertos: a, stroopB_aciertos: b } = casoDelManual().naturales
    expect(Number(a) + Number(b)).toBe(165)
    expect(valor({}, 'OM')).toEqual([193, 85, 'Normal'])
    expect(valor({ stroopA_aciertos: Number(a) - 10 }, 'OM')).toEqual([
      183,
      55,
      'Alteración severa',
    ])
    expect(valor({ stroopB_aciertos: 80 }, 'OM')).toEqual([189, 73, 'Alteración leve-moderada'])
    expect(b).toBe(84)
    expect(textoDe('sensibilidad')).toContain('165 de sus 193 puntos')
    expect(textoDe('caso-del-manual')).toContain('la orbitomedial pasa de 85 a 73')
  })

  it('el total del caso queda por debajo de sus tres áreas', () => {
    const valores = (['OM', 'PFA', 'DL', 'TOTAL'] as const).map((c) => valor({}, c)[1])
    expect(valores).toEqual([85, 90, 58, 57])
    expect(textoDe('camino')).toContain('las áreas dan 85, 90 y 58, y el total da 57')
  })

  it('los códigos que pone de ejemplo', () => {
    const g = grupo('31-55_esc10-24')
    const codigo = (variable: Parameters<typeof codificar>[1], natural: number) => {
      const fila = filaDeTablaA(g, variable) ?? []
      return fila.find(
        ({ rango }) =>
          rango && natural >= rango.min && (rango.max === null || natural <= rango.max),
      )?.codigo
    }
    expect(codigo('laberintos_atravesar', 3)).toBe(1)
    expect(codigo('laberintos_atravesar', 9)).toBe(1)
    expect(casoDelManual().naturales.senalamiento_perseveraciones).toBe(6)
    expect(codigo('senalamiento_perseveraciones', 6)).toBe(2)
  })

  it('el código 5 es siempre el mejor rendimiento', () => {
    const MEJOR_ALTO = /^(fluidez_aciertos|juego_puntuacion_total|semantica_)/
    for (const g of DATOS.grupos) {
      for (const variable of g.sumandos.OM.codificadas
        .concat(g.sumandos.PFA.codificadas, g.sumandos.DL.codificadas)) {
        const minimos = (filaDeTablaA(g, variable) ?? []).flatMap(({ rango }) =>
          rango ? [rango.min] : [],
        )
        const suben = [...minimos].sort((a, b) => a - b)
        const esperado = MEJOR_ALTO.test(variable) ? suben : [...suben].reverse()
        expect(minimos, `${g.id} ${variable} ${VARIABLES[variable].rotulo}`).toEqual(esperado)
      }
    }
  })

  it('la cuenta de cada mil personas', () => {
    const { con, sin } = DE_CADA_MIL
    expect(con.total + sin.total).toBe(1000)
    expect([con.bajos / con.total, 1 - sin.bajos / sin.total]).toEqual([0.9, 0.9])
    expect(con.bajos + sin.bajos).toBe(140)
    expect(con.bajos / (con.bajos + sin.bajos)).toBeCloseTo(1 / 3, 1)
  })

  it('los repartos de la curva normal', () => {
    /** Área bajo la curva a la izquierda de z, por la regla de Simpson. */
    const hasta = (z: number) => {
      const [inicio, tramos] = [-8, 2000]
      const paso = (z - inicio) / tramos
      const altura = (x: number) => Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI)
      return Array.from({ length: tramos + 1 }, (_, i) => {
        const peso = i === 0 || i === tramos ? 1 : i % 2 ? 4 : 2
        return peso * altura(inicio + i * paso)
      }).reduce((suma, uno) => suma + (uno * paso) / 3, 0)
    }
    const enZ = (normalizada: number) => (normalizada - 100) / 15
    const [severa, leve, normal] = [enZ(69.5), enZ(84.5), enZ(115.5)].map(hasta) as [
      number,
      number,
      number,
    ]
    const repartos = [normal - leve, 1 - normal, leve - severa, severa]
    expect(repartos.map((parte) => Math.round(parte * 100))).toEqual([70, 15, 13, 2])
    expect(textoDe('escala')).toContain(
      '70 quedarían en el nivel normal, 15 en normal alto, 13 en alteración leve-moderada y 2 en severa',
    )
    const bajas = 45 * hasta((6.5 - 10) / 3)
    expect([Math.floor(bajas), Math.ceil(bajas)]).toEqual([5, 6])
    expect(textoDe('perfil')).toContain('cinco o seis por debajo de 7')
  })
})

describe.runIf(existsSync(WORD))('la teoría frente al manual', () => {
  const parrafos = existsSync(WORD) ? leerParrafos(readFileSync(WORD)) : []
  const veces = (patron: RegExp) => parrafos.filter((parrafo) => patron.test(parrafo)).length

  it('los procesos del mapa son los de la tabla 2-1', () => {
    const tabla = parrafos.map((parrafo) => parrafo.toLowerCase())
    for (const { procesos } of MAPA_CONCEPTUAL) {
      for (const { nombre } of procesos) {
        expect(tabla.some((texto) => texto.includes(igualar(nombre).toLowerCase())), nombre).toBe(
          true,
        )
      }
    }
  })

  it('la desviación de 15 se repite y la de 10 sale una sola vez', () => {
    expect(veces(/desviación estándar de 10\b/)).toBe(1)
    expect(veces(/desviación estándar de 15\b/)).toBeGreaterThan(1)
  })
})
