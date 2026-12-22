import { describe, expect, it } from 'vitest'
import { DATOS, VARIABLES, type Variable } from '../src/motor'
import { codificar } from '../src/motor/codificar'
import { errataA, errataPerfil, erratasB, tocaNatural } from '../src/motor/erratas'
import { normalizar } from '../src/motor/normalizar'
import { ubicarEnPerfil } from '../src/motor/perfil'
import { esOrdenamiento } from '../src/motor/variables'

// Barrido de todos los valores posibles en los once grupos, contra las tablas leídas de la
// forma más simple. El motor solo puede dar un número si la tabla trae uno y no hay errata.

function* valoresDe(variable: Variable): Generator<number> {
  const { maximo, esTiempo } = VARIABLES[variable]
  const hasta = maximo ?? (esTiempo ? 1000 : 200)
  for (let valor = esOrdenamiento(variable) ? 1 : 0; valor <= hasta; valor += 1) yield valor
}

const contiene = (valor: number, min: number, max: number | null) =>
  valor >= min && (max === null || valor <= max)

describe.each(DATOS.grupos.map((g) => [g.id, g] as const))('%s', (_, g) => {
  it('tabla A: un código si la fila trae uno; si no, pregunta', () => {
    const fallos: string[] = []
    for (const [nombre, fila] of Object.entries(g.tablaA)) {
      const variable = nombre as Variable
      for (const valor of valoresDe(variable)) {
        const impresos = fila.flatMap((rango, i) =>
          rango && contiene(valor, rango.min, rango.max) ? [i + 1] : [],
        )
        const seguro = impresos.length === 1 && !errataA(g.id, variable, valor)
        const obtenida = codificar(g, variable, valor, {})
        const codigo = obtenida.estado === 'codificada' ? obtenida.codigo : null
        if (codigo !== (seguro ? impresos[0] : null)) fallos.push(`${variable} ${valor}: ${codigo}`)
      }
    }
    expect(fallos).toEqual([])
  })

  it.each(['OM', 'PFA', 'DL', 'TOTAL'] as const)('tabla B, %s: una fila, o fuera de ella', (columna) => {
    const fallos: string[] = []
    for (let natural = 0; natural <= 520; natural += 1) {
      // Las filas con errata tienen su prueba en erratas.test.ts.
      if (erratasB(g.id, columna).some((errata) => tocaNatural(errata, natural))) continue
      const impresas = g.tablaB[columna].filter(([n]) => n === natural)
      const obtenida = normalizar(g, columna, natural, {})
      const normalizada = obtenida.estado === 'normalizada' ? obtenida.normalizada : null
      const coincide =
        impresas.length === 0
          ? normalizada?.tipo === 'menor' || normalizada?.tipo === 'mayor'
          : normalizada?.tipo === 'exacta' && normalizada.valor === impresas[0]?.[1]
      if (impresas.length > 1 || !coincide) fallos.push(`${natural}: ${JSON.stringify(obtenida)}`)
    }
    expect(fallos).toEqual([])
  })

  it('perfil: nivel impreso, o más allá de las celdas, o pregunta', () => {
    const fallos: string[] = []
    for (const [nombre, columna] of Object.entries(g.perfil)) {
      const variable = nombre as Variable
      const niveles = Object.keys(columna).map(Number)
      const extremos = [`menor ${Math.min(...niveles)}`, `mayor ${Math.max(...niveles)}`]
      for (const valor of valoresDe(variable)) {
        const impresos = Object.entries(columna).flatMap(([nivel, { min, max }]) =>
          min !== null && contiene(valor, min, max) ? [Number(nivel)] : [],
        )
        const intervalo = `${Math.min(...impresos)} a ${Math.max(...impresos)}`
        // Sin errata, un hueco solo puede estar más allá de la última celda.
        const esperados = errataPerfil(g.id, variable, valor)
          ? [impresos.length > 1 ? intervalo : 'pendiente']
          : impresos.length > 0
            ? [intervalo]
            : extremos

        const obtenida = ubicarEnPerfil(g, variable, valor, {})
        const nivel = obtenida.estado === 'ubicada' ? obtenida.nivel : null
        const leido = !nivel
          ? obtenida.estado
          : nivel.tipo === 'celda'
            ? `${nivel.desde} a ${nivel.hasta}`
            : `${nivel.tipo} ${nivel.limite}`
        if (!esperados.includes(leido)) fallos.push(`${variable} ${valor}: ${leido}`)
      }
    }
    expect(fallos).toEqual([])
  })
})
