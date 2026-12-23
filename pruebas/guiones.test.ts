import { describe, expect, it } from 'vitest'
import { calificarLaberintos } from '../src/motor'
import { PRACTICAS } from '../src/practica'
import { CASOS_DE_CARTAS } from '../src/practica/cartas/casos'
import { elegidasPorDefecto, guionDeCartas, pieDe } from '../src/practica/cartas/guion'
import { abrirGuion, no, preguntar, si } from '../src/practica/guion'
import { CASOS_DE_LABERINTOS, filaDe, limiteDe } from '../src/practica/laberintos/casos'
import {
  compararLaberintos,
  type FilaDelReto,
  type RegistroDelReto,
} from '../src/practica/laberintos/comparar'
import { guionDeLaberintos } from '../src/practica/laberintos/guion'
import type { Decision, Paso } from '../src/practica/tipos'

const GUIONES = Object.entries(PRACTICAS).flatMap(([subprueba, { casos, guion }]) =>
  casos.map(({ id }): [string, readonly Paso<unknown>[]] => [`${subprueba}: ${id}`, guion(id)]),
)

describe.each(GUIONES)('guion de %s', (_, pasos) => {
  const decisiones = pasos.flatMap((paso) => paso.decisiones)

  it('cada decisión tiene respuesta, y cada respuesta su porqué', () => {
    expect(decisiones.length).toBeGreaterThan(5)
    for (const decision of decisiones) {
      if (decision.tipo === 'opcion') {
        const correctas = decision.opciones.filter(({ correcta }) => correcta)
        expect(correctas.length, decision.pregunta).toBeGreaterThan(0)
        expect(correctas.length).toBeLessThan(decision.opciones.length)
        for (const { texto, porque } of decision.opciones) {
          expect(texto.length * porque.length, decision.pregunta).toBeGreaterThan(0)
        }
      }
      if (decision.tipo === 'numero') {
        expect(Number.isFinite(decision.correcto)).toBe(true)
        // Una trampa que coincide con la respuesta corregiría a quien acierta.
        for (const { valor } of decision.trampas) expect(valor).not.toBe(decision.correcto)
      }
    }
  })

  it('cada paso dice por qué, y ningún texto quedó a medias', () => {
    for (const paso of pasos) {
      expect(paso.razones.length, paso.titulo).toBeGreaterThan(0)
      const textos = [paso.titulo, paso.hace, paso.anota, ...paso.razones.map(({ texto }) => texto)]
      for (const texto of textos) {
        if (texto === null) continue
        expect(texto.trim().length, paso.titulo).toBeGreaterThan(0)
        expect(texto).not.toMatch(/undefined|null|NaN|\$\{| {2}/)
      }
    }
  })
})

describe('mientras se decide', () => {
  const REGLA = 'hanoi.consigna'
  const decision = preguntar(REGLA, '¿Qué haces?', si('Esto', 'Sí.'), no('Lo otro', 'No.'))
  const razones = [{ texto: 'Porque sí.', regla: REGLA }] as const

  /** La mesa que se ve en el segundo paso antes de contestar. */
  function mesaAlDecidir(empieza: 'persona' | 'evaluador', mesaAntes?: string) {
    const guion = abrirGuion<string, null>({ mesa: 'antes', hoja: null, segundo: null })
    guion.paso({ donde: '', titulo: '', razones })
    guion.poner({ mesa: 'después' })
    guion.paso({ donde: '', titulo: '', razones, empieza, decision, ...(mesaAntes && { mesaAntes }) })
    const { mesa, mesaAntes: previa } = guion.pasos[1]!.escena
    return previa ?? mesa
  }

  it('si actúa el evaluador, la mesa no adelanta lo que hará', () => {
    expect(mesaAlDecidir('evaluador')).toBe('antes')
    expect(mesaAlDecidir('evaluador', 'otra')).toBe('otra')
  })

  it('si actúa la persona, se ve lo que hizo: sobre eso se decide', () => {
    expect(mesaAlDecidir('persona')).toBe('después')
  })
})

describe('el guion termina donde dice el motor', () => {
  it.each(CASOS_DE_LABERINTOS.map((caso) => [caso.id, caso] as const))('%s', (_, caso) => {
    const { hoja } = guionDeLaberintos(caso).at(-1)!.escena
    const clave = calificarLaberintos(caso.recorridos.map((recorrido) => filaDe(recorrido)))!
    expect(hoja.totales).toMatchObject({ atraviesa: clave.atravesar, sinSalida: clave.sinSalida })
    expect(Math.abs(hoja.totales.tiempo! - clave.tiempo)).toBeLessThan(0.5)
    for (const { laberinto, segundos } of caso.recorridos) {
      expect(hoja.filas[laberinto].tiempo).toBe(segundos ?? 'suspendido')
    }
  })

  it.each(CASOS_DE_CARTAS.map((caso) => [caso.id, caso] as const))('%s', (_, caso) => {
    const elegidas = elegidasPorDefecto(caso)
    const pasos = guionDeCartas(caso, elegidas)
    expect(pasos.at(-1)!.escena).toEqual({
      puestas: caso.jugadas.length,
      segundo: caso.segundos,
      pie: pieDe(caso, elegidas),
    })
    const preguntadas = pasos.flatMap(({ decisiones }) =>
      decisiones.filter((una): una is Extract<Decision, { tipo: 'marcas' }> => una.tipo === 'marcas'),
    )
    expect(preguntadas.map(({ ensayo }) => ensayo)).toEqual(
      caso.jugadas.map(({ numero }) => numero),
    )
  })
})

describe('comparación del reto de laberintos', () => {
  const caso = (id: string) => CASOS_DE_LABERINTOS.find((uno) => uno.id === id)!

  function perfecto(id: string): RegistroDelReto {
    const uno = caso(id)
    const filas = Object.fromEntries(
      uno.recorridos.map((recorrido) => {
        const { segundos, ...errores } = filaDe(recorrido)
        const fila: FilaDelReto = {
          ...errores,
          tiempo: segundos,
          cronometro: segundos,
          suspendido: segundos === null ? limiteDe(uno) : null,
        }
        return [recorrido.laberinto, fila]
      }),
    ) as RegistroDelReto['filas']
    const clave = calificarLaberintos(uno.recorridos.map((recorrido) => filaDe(recorrido)))!
    return {
      filas,
      atraviesa: clave.atravesar,
      sinSalida: clave.sinSalida,
      promedio: clave.tiempo,
      redondeo: { camila: 26, mateo: 105, elvira: 'medio' as const }[id]!,
    }
  }
  const reglas = (id: string, registro: RegistroDelReto) =>
    compararLaberintos(caso(id), registro, 2).diferencias.map(({ regla }) => regla)

  it.each(['camila', 'mateo', 'elvira'])('%s: un registro correcto no tiene diferencias', (id) => {
    expect(reglas(id, perfecto(id))).toEqual([])
  })

  it('distingue contar mal, medir mal y convertir mal', () => {
    const bueno = perfecto('mateo')
    const con = (cambio: Partial<FilaDelReto>): RegistroDelReto => ({
      ...bueno,
      filas: { ...bueno.filas, 3: { ...bueno.filas[3], ...cambio } },
    })
    expect(reglas('mateo', con({ sinSalida: 0 }))).toContain('laberintos.mitad')
    expect(reglas('mateo', con({ cronometro: 60, tiempo: 60 }))).toContain('laberintos.cronometro')
    expect(reglas('mateo', con({ tiempo: 112 }))).toContain('laberintos.segundos')
  })

  it('Mateo: suspender a los cuatro minutos es un error a los 7 años', () => {
    const bueno = perfecto('mateo')
    const fila = { ...bueno.filas[4], suspendido: 240, tiempo: null, cronometro: null, atraviesa: 1 }
    const registro = { ...bueno, filas: { ...bueno.filas, 4: fila } }
    const [primera] = compararLaberintos(caso('mateo'), registro, 2).diferencias
    expect(primera).toMatchObject({ regla: 'laberintos.limite', donde: 'Laberinto 4' })
  })

  it('Elvira: suspender medio minuto tarde también es un error', () => {
    const bueno = perfecto('elvira')
    const fila = { ...bueno.filas[4], suspendido: 270 }
    const registro = { ...bueno, filas: { ...bueno.filas, 4: fila } }
    expect(compararLaberintos(caso('elvira'), registro, 2).diferencias).toContainEqual(
      expect.objectContaining({
        regla: 'laberintos.limite',
        donde: 'Laberinto 4',
        tuyo: 'Suspendiste a los 4:30',
      }),
    )
  })

  it('Elvira: aunque se anote un tiempo, el laberinto suspendido no entra en el promedio', () => {
    const bueno = perfecto('elvira')
    const fila = { ...bueno.filas[4], tiempo: 240 }
    expect(reglas('elvira', { ...bueno, filas: { ...bueno.filas, 4: fila } })).toEqual([])
  })

  it('Elvira: sumar los errores del laberinto suspendido se señala aparte', () => {
    const bueno = perfecto('elvira')
    expect(reglas('elvira', { ...bueno, atraviesa: 2 })).toEqual(['laberintos.resueltos'])
    expect(reglas('elvira', { ...bueno, redondeo: 62 })).toEqual(['laberintos.redondeo'])
    expect(reglas('elvira', { ...bueno, promedio: 49.2 })).toEqual(['laberintos.promedio'])
  })
})
