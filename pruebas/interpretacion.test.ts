import { describe, expect, it } from 'vitest'
import { EJEMPLO } from '../src/almacen'
import { crearEvaluacion, type EvaluacionGuardada } from '../src/almacen/evaluacion'
import { SIN_APLICAR } from '../src/aplicar/aplicacion'
import { anotarHoja, SIN_DETALLE, type Registro } from '../src/detalle/registro'
import { APARTADOS } from '../src/informe/borrador'
import { interpretar } from '../src/interpretacion'
import { PROCESOS, REGLAS, RITMO, SIN_PROCESO } from '../src/interpretacion/reglas'
import {
  calificar,
  DATOS,
  LAMINA_1,
  LISTA_DE_VARIABLES,
  VARIABLES,
  type IdGrupo,
  type Naturales,
} from '../src/motor'
import { buscarProtocolo, naturalesDe } from '../src/practica/laboratorio/clave'

const datos = { persona: 'P-001', fecha: '2026-12-24', nacimiento: null }

function inventada(grupo: IdGrupo, numero: number): EvaluacionGuardada {
  const protocolo = buscarProtocolo(`${grupo}.${numero}`)!
  const { edad, escolaridad } = protocolo.persona
  return {
    ...crearEvaluacion({ ...datos, edad, escolaridad }),
    naturales: naturalesDe(protocolo, 'baja'),
  }
}

const con = (naturales: Naturales, mas: Partial<EvaluacionGuardada> = {}): EvaluacionGuardada => ({
  ...EJEMPLO,
  naturales: { ...EJEMPLO.naturales, ...naturales },
  ...mas,
})

const FIGURAS = LAMINA_1.flat()

/** Situaciones que una persona inventada no da: entre todas hacen hablar a cada regla. */
const HECHAS_A_MANO: readonly EvaluacionGuardada[] = [
  EJEMPLO,
  // Sin baremo: 30 años y 2 de escolaridad.
  { ...EJEMPLO, edad: 30, escolaridad: 2 },
  // Falta una subprueba entera y una puntuación suelta.
  con({
    fluidez_aciertos: 'no-aplicada',
    fluidez_perseveraciones: 'no-aplicada',
    suma_tiempo: 'no-aplicada',
  }),
  con(
    {},
    {
      aplicacion: {
        ...SIN_APLICAR,
        incidencias: 'Entró alguien\n dos veces.',
        observaciones: { laberintos: 'Levantó el lápiz a menudo', suma: 'Contaba en voz baja' },
        sesiones: [
          { desde: '2026-12-20T15:00:00.000Z', hasta: '2026-12-20T15:30:00.000Z' },
          { desde: '2026-12-22T15:00:00.000Z', hasta: '2026-12-22T15:20:00.000Z' },
        ],
      },
    },
  ),
  // Todo lo peor posible: lento, con fallos y en todos los procesos.
  con({
    laberintos_tiempo: 400,
    senalamiento_tiempo: 900,
    suma_tiempo: 900,
    resta100_tiempo: 900,
    stroopA_tiempo: 900,
    stroopB_tiempo: 900,
    refranes_tiempo: 900,
    juego_riesgo_pct: 90,
    juego_puntuacion_total: 0,
    hanoi3_movimientos: 60,
    hanoi4_movimientos: 90,
    metamemoria_neg: 30,
    semantica_abstractas: 0,
    refranes_aciertos: 0,
    resta100_aciertos: 0,
    suma_aciertos: 0,
  }),
]

/** Con hojas detalladas, que dejan ver los tipos de error. */
function conHojas(): EvaluacionGuardada {
  const vacio: Registro = { naturales: {}, ...SIN_DETALLE }
  const senaladas = [...FIGURAS.slice(0, 4), ...FIGURAS.slice(0, 4), ...FIGURAS.slice(0, 4)]
  const casillas = Array.from({ length: 30 }, (_, i) => ({
    bloque: (i < 15 ? 5 : 1) as 5 | 1,
    castigo: null,
  }))
  const marcas = Object.fromEntries(Array.from({ length: 40 }, (_, i) => [i, 'error' as const]))
  const torre = { movimientos: 80, tipo1: 2, tipo2: 1, corte: null, tiempo: 100 }
  const pasos: readonly ((registro: Registro) => Registro)[] = [
    (uno) => anotarHoja(uno, 'senalamiento', { senaladas, tiempo: 60 }),
    (uno) => anotarHoja(uno, 'juego', { casillas, ultimaDelCuatro: 0, respuestas: [] }),
    (uno) => anotarHoja(uno, 'stroop-a', { marcas, leidas: 84, tiempo: 60 }),
    (uno) => anotarHoja(uno, 'hanoi', { tareas: { 3: torre } }),
  ]
  const registro = pasos.reduce((actual, paso) => paso(actual), vacio)
  return {
    ...crearEvaluacion({ ...datos, edad: 40, escolaridad: 16 }),
    ...registro,
    // Escrita a mano: no es la que da su hoja.
    naturales: { ...registro.naturales, senalamiento_perseveraciones: 9 },
  }
}

const INVENTADAS = DATOS.grupos.flatMap(({ id }) =>
  Array.from({ length: 12 }, (_, i) => inventada(id, i + 1)),
)

/** La misma evaluación con todo decidido: la primera opción o, si no hay, sin valor. */
function decidida(evaluacion: EvaluacionGuardada): EvaluacionGuardada {
  const resultado = calificar(evaluacion)
  if (resultado.tipo !== 'con-baremo' || resultado.pendientes.length === 0) return evaluacion
  const elecciones = Object.fromEntries(
    resultado.pendientes.map(({ id, opciones }) => [id, opciones[0]?.eleccion ?? 'sin-valor']),
  )
  return decidida({ ...evaluacion, elecciones: { ...evaluacion.elecciones, ...elecciones } })
}

const TODAS = [
  ...HECHAS_A_MANO,
  conHojas(),
  ...INVENTADAS,
  ...INVENTADAS.map(decidida),
  decidida(con({ laberintos_tiempo: 30.5 })),
].map((evaluacion) => ({
  evaluacion,
  ...interpretar(evaluacion),
}))

describe('las reglas', () => {
  it('se llaman como su apartado, sin repetirse, y dicen cuándo hablan', () => {
    expect(new Set(REGLAS.map(({ id }) => id)).size).toBe(REGLAS.length)
    for (const { id, apartado, cuando } of REGLAS) {
      expect(id.split('.')[0]).toBe(apartado)
      expect(cuando).toMatch(/^[A-ZÁÉÍÓÚ].*\.$/)
    }
  })

  it.each(REGLAS.map((regla) => [regla.id, regla] as const))(
    '%s habla alguna vez y, si no es de las de siempre, también calla',
    (id, { cuando }) => {
      const hablan = TODAS.filter(({ aplicadas }) => aplicadas.some((una) => una.id === id))
      expect(hablan.length).toBeGreaterThan(0)
      if (!/^(Siempre|Un párrafo por área)/.test(cuando)) {
        expect(hablan.length).toBeLessThan(TODAS.length)
      }
    },
  )

  it('cada puntuación es de un proceso, un tiempo o está declarada aparte', () => {
    const repartidas = [
      ...PROCESOS.flatMap(({ puntuaciones }) => puntuaciones),
      ...RITMO.map(({ tiempo }) => tiempo),
      ...SIN_PROCESO,
    ]
    expect([...repartidas].sort()).toEqual([...LISTA_DE_VARIABLES].sort())
  })

  it('la precisión de una tarea mira todas sus puntuaciones que no son tiempo', () => {
    const conTiempo = LISTA_DE_VARIABLES.filter((una) => VARIABLES[una].esTiempo)
    expect(RITMO.map(({ tiempo }) => tiempo).sort()).toEqual([...conTiempo].sort())
    for (const { tiempo, precision } of RITMO) {
      const tarea = tiempo.replace('_tiempo', '')
      expect([...precision].sort()).toEqual(
        LISTA_DE_VARIABLES.filter((una) => una.startsWith(`${tarea}_`) && una !== tiempo).sort(),
      )
    }
  })
})

describe('lo que escriben', () => {
  const textos = TODAS.flatMap(({ propuestas, advertencias }) => [
    ...APARTADOS.map((apartado) => propuestas[apartado]),
    advertencias,
  ]).filter(Boolean)

  it('cada párrafo acaba en punto y lleva su fuente en la última línea', () => {
    for (const parrafo of new Set(textos.flatMap((texto) => texto.split('\n\n')))) {
      const lineas = parrafo.split('\n')
      expect(lineas.at(-1)).toMatch(/^\[(Manual|Perfiles de ejecución|Nota didáctica|Registro de la evaluación).*\]$/)
      expect(lineas.length).toBeGreaterThan(1)
      expect(lineas.at(-2)).toMatch(/[.»)]$/)
    }
  })

  it('no deja huecos ni puntuación rota', () => {
    for (const texto of new Set(textos)) {
      expect(texto).not.toMatch(/undefined|NaN|null|\[object|Infinity/)
      expect(texto).not.toMatch(/ {2}|\.\.| [,;]| \.(?!\d)|:\.|: ?;|\(\)|«»/)
    }
  })

  it('no diagnostica, no atribuye daño ni recomienda tratamiento', () => {
    const cuerpo = textos.join('\n').replaceAll('Una puntuación baja no localiza una lesión.', '')
      .replaceAll('no un diagnóstico', '')
      .replaceAll('cuestionario de daño frontal', '')
    expect(cuerpo).not.toMatch(
      /tiene daño|daño en|lesi[oó]n|diagn[oó]stic|trastorno|padece|s[ií]ndrome|demencia|tratamiento|terapia|rehabilit|patol[oó]g|paciente/i,
    )
    expect(cuerpo).toContain('el rendimiento es compatible con')
  })
})

describe('el caso del manual', () => {
  const { propuestas } = interpretar(EJEMPLO)

  it('dice el total y las áreas con el número y el nombre del nivel', () => {
    expect(propuestas.total).toContain('es 57 (natural 364), nivel «Alteración severa»')
    expect(propuestas.total).toContain('a 2.9 desviaciones estándar por debajo de la media')
    expect(propuestas.areas).toContain('Orbitomedial: 85 (natural 193), nivel «Normal».')
    expect(propuestas.areas).toContain('Prefrontal anterior: 90 (natural 18), nivel «Normal».')
    expect(propuestas.areas).toContain('Dorsolateral: 58 (natural 153), nivel «Alteración severa».')
    expect(propuestas.areas).toContain('165 de los 193 puntos naturales')
  })

  it('avisa de las áreas a un punto de cambiar de nivel', () => {
    expect(propuestas.areas).toContain(
      'Orbitomedial: con un punto natural menos sería 82, «Alteración leve-moderada».',
    )
    expect(propuestas.areas).toContain(
      'Prefrontal anterior: con un punto natural menos sería 83, «Alteración leve-moderada».',
    )
  })

  it('no da por buena la validez: aciertos y errores de Stroop B no encajan', () => {
    expect(propuestas.validez).toContain('84 aciertos y 4 errores suman 88')
    expect(propuestas.validez).not.toContain('Nada de lo registrado impide')
  })

  it('cuenta como baja una lista no lograda, aunque el perfil no tenga celda para ella', () => {
    expect(propuestas.cualitativo).toContain('no logró en cinco ensayos la lista 2 y la lista 3')
    expect(propuestas.hipotesis).toContain('lista 2 (no lograda)')
  })

  it('cada hipótesis trae lo que la apoya, lo que la contradice y lo que falta saber', () => {
    const cuantas = propuestas.hipotesis.match(/^Hipótesis \d+\./gm)?.length ?? 0
    expect(cuantas).toBeGreaterThan(2)
    for (let i = 1; i <= cuantas; i++) {
      const parrafo = propuestas.hipotesis.split('\n\n').find((uno) => uno.startsWith(`Hipótesis ${i}.`))
      expect(parrafo).toMatch(/\n– A favor\. .+\n– En contra\. .+/)
      expect(propuestas.hipotesis).toContain(`Para la hipótesis ${i} falta saber `)
    }
  })
})

describe('las advertencias obligatorias', () => {
  it('van siempre, con la sensibilidad del grupo calculada', () => {
    const { advertencias } = interpretar(EJEMPLO)
    expect(advertencias).toContain('450 personas')
    expect(advertencias).toContain('Usarlas en Perú exige cautela')
    expect(advertencias).toContain('.80')
    expect(advertencias).toContain('no trae el error estándar de medida')
    expect(advertencias).toContain('6.8 en prefrontal anterior')
    expect(advertencias).toContain('no localiza una lesión')
    for (const { evaluacion, advertencias: suyas } of TODAS) {
      expect(suyas).toContain('no localiza una lesión')
      const conBaremo = !(evaluacion.edad === 30 && evaluacion.escolaridad === 2)
      expect(suyas.includes('un punto natural mueve de media')).toBe(conBaremo)
    }
  })
})

describe('casos límite', () => {
  it('sin baremo no interpreta niveles, y dice por qué', () => {
    const { propuestas } = interpretar(HECHAS_A_MANO[1]!)
    expect(propuestas.validez).toMatch(/no se normalizan ni se comparan con el grupo más cercano/)
    for (const apartado of ['total', 'areas', 'perfil', 'cualitativo', 'hipotesis'] as const) {
      expect(propuestas[apartado]).toContain('Sin baremo no hay con qué comparar')
    }
  })

  it('lo que falta se nombra y no se convierte en cero', () => {
    const { propuestas } = interpretar(HECHAS_A_MANO[2]!)
    expect(propuestas.pruebas).toContain('No se aplicó: Suma consecutiva (tiempo) y Fluidez verbal.')
    expect(propuestas.validez).toContain('Faltar no es lo mismo que sacar cero.')
    expect(propuestas.validez).toContain('El área dorsolateral y el total de la batería quedan sin normalizar.')
    expect(propuestas.total).toContain('no se normaliza')
    expect(propuestas.validez).toContain('La lectura que sigue es parcial')
  })

  it('cita lo observado y las incidencias, en una línea', () => {
    const { propuestas } = interpretar(HECHAS_A_MANO[3]!)
    expect(propuestas.validez).toContain('se anotó: «Entró alguien dos veces.».')
    expect(propuestas.validez).toContain('Se aplicó en 2 días')
    expect(propuestas.pruebas).toContain('La aplicación duró 50 minutos, sin contar 1 pausa.')
    expect(propuestas.cualitativo).toContain('Laberintos: «Levantó el lápiz a menudo»')
    expect(propuestas.cualitativo).not.toContain('Contaba en voz baja')
    expect(propuestas.observaciones).toContain('Suma consecutiva: Contaba en voz baja')
  })

  it('con hoja detallada distingue los tipos de error y la marcha del juego', () => {
    const { cualitativo, validez } = interpretar(conHojas()).propuestas
    expect(cualitativo).toContain('100 % en la primera mitad y el 0 % en la segunda')
    expect(cualitativo).toContain('hizo 8 señalamientos repetidos y omitió 21 figuras')
    expect(cualitativo).toContain('2 veces movió dos discos a la vez y 1 vez puso uno grande sobre uno pequeño')
    expect(cualitativo).toContain('falló tanto o más al leer que al nombrar el color')
    expect(validez).toContain('Perseveraciones: cuenta 9; la hoja da 8.')
  })
})
