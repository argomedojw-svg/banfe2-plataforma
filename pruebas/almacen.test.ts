import { describe, expect, it } from 'vitest'
import { cifrar, ClaveIncorrecta } from '../src/almacen/cifrado'
import {
  abrirCopia,
  escribirCopia,
  leerArchivo,
  planearImportacion,
  resolverImportacion,
} from '../src/almacen/copia'
import {
  cambiosDesdeElCierre,
  crearEvaluacion,
  fotografiar,
  leerEvaluacion,
  normalizarCodigo,
  revisarCodigo,
  type EvaluacionGuardada,
} from '../src/almacen/evaluacion'
import { calificar, DATOS } from '../src/motor'
import { revisarContenido, revisarNombre } from '../scripts/reglas-revision.mjs'

function guardada(cambios: Partial<EvaluacionGuardada> = {}): EvaluacionGuardada {
  const { edad, escolaridad, naturales } = DATOS.caso_manual
  return {
    ...crearEvaluacion({ persona: 'P-001', fecha: '2026-12-22', nacimiento: null, edad, escolaridad }),
    naturales: { ...naturales, stroopB_tiempo: 'no-aplicada' },
    elecciones: { 'redondeo:0.5': 'sube', 'codigo:31-55_esc10-24:suma_tiempo:12': 4 },
    revision: 3,
    ...cambios,
  }
}

describe('código de la persona', () => {
  it.each(['P-001', 'eval.7', '2026-A', 'ñ1'])('acepta %s', (codigo) => {
    expect(revisarCodigo(codigo)).toBeNull()
  })

  it.each([
    ['vacío', '', /Escribe un código/],
    ['un nombre', 'Lucía', /parece un nombre/],
    ['nombre y apellido', 'Ana Ruiz 2', /solo letras/],
    ['un DNI', '4'.repeat(8), /DNI/],
    ['demasiado largo', 'P'.repeat(20) + '1', /20 caracteres/],
  ])('rechaza %s', (_, codigo, motivo) => {
    expect(revisarCodigo(codigo)).toMatch(motivo)
  })

  it('no distingue mayúsculas ni espacios alrededor', () => {
    expect(normalizarCodigo(' p-ñ1 ')).toBe('P-Ñ1')
  })
})

describe('evaluación que llega de un archivo', () => {
  it('se lee igual que se guardó', () => {
    const original = guardada()
    expect(leerEvaluacion(JSON.parse(JSON.stringify(original)))).toEqual(original)
  })

  it('trae sus hojas detalladas y lo corregido a mano', () => {
    const con = guardada({
      detalle: {
        suma: { anotadas: { suma: [6, 11, null, 16] }, tiempos: { suma: 40 } },
        hanoi: { tareas: {} },
      },
      corregidas: ['suma_aciertos'],
    })
    expect(leerEvaluacion(JSON.parse(JSON.stringify(con)))).toEqual(con)
  })

  it('las de antes de la fase 6 no tenían hojas, y se leen igual', () => {
    const { detalle: _, corregidas: __, ...antigua } = guardada()
    expect(leerEvaluacion(antigua)).toEqual(guardada({ ...antigua, detalle: {}, corregidas: [] }))
  })

  it('descarta lo que no conoce', () => {
    const leida = leerEvaluacion({ ...guardada(), nombre: 'algo que no debería estar' })
    expect(leida).not.toHaveProperty('nombre')
  })

  it.each([
    ['sin identificador', { id: '' }, 'falta el identificador'],
    ['con un nombre por código', { persona: 'Lucía' }, 'el código no es válido'],
    ['con una fecha imposible', { fecha: '2026-02-30' }, 'la fecha de evaluación no es válida'],
    ['con edad negativa', { edad: -1 }, 'la edad no es válida'],
    ['con media escolaridad', { escolaridad: 4.5 }, 'la escolaridad no es válida'],
    ['con una puntuación inventada', { naturales: { memoria: 3 } }, 'no existe la puntuación «memoria»'],
    ['con texto por número', { naturales: { suma_tiempo: '12' } }, 'la puntuación «suma_tiempo» no se entiende'],
    ['con una decisión rara', { elecciones: { x: 'quizá' } }, 'las decisiones no se entienden'],
    ['con una hoja dañada', { detalle: { suma: { anotadas: 3 } } }, 'la hoja «suma» no se entiende'],
    ['con una corrección inventada', { corregidas: ['memoria'] }, 'las correcciones a mano no se entienden'],
    ['con un cierre a medias', { cierre: { fecha: '2026-12-22', totales: { OM: 1 } } }, 'los totales del cierre no se entienden'],
  ])('rechaza una %s', (_, cambio, motivo) => {
    expect(() => leerEvaluacion({ ...guardada(), ...cambio })).toThrow(motivo)
  })
})

describe('cierre', () => {
  it('conserva lo que se leía y nota si después cambia', () => {
    const evaluacion = guardada({ naturales: DATOS.caso_manual.naturales, elecciones: {} })
    const totales = fotografiar(calificar(evaluacion))
    expect(totales?.TOTAL).toEqual({ natural: 364, normalizada: '57', nivel: 'Alteración severa' })

    const cierre = { fecha: '2026-12-22T10:00:00.000Z', totales }
    expect(cambiosDesdeElCierre(cierre, calificar(evaluacion))).toEqual([])
    const conCorreccion = { ...evaluacion.naturales, stroopB_aciertos: 80 }
    expect(cambiosDesdeElCierre(cierre, calificar({ ...evaluacion, naturales: conCorreccion }))).toEqual(
      ['OM', 'TOTAL'],
    )
  })

  it.each([{ normalizada: '60' }, { nivel: 'Normal' }])(
    'nota si la misma suma se leía con otra %o',
    (antes) => {
      const evaluacion = guardada({ naturales: DATOS.caso_manual.naturales, elecciones: {} })
      const totales = fotografiar(calificar(evaluacion))
      if (!totales) throw new Error('El caso del manual tiene baremo')
      const cierre = {
        fecha: '2026-12-22T10:00:00.000Z',
        totales: { ...totales, DL: { ...totales.DL, ...antes } },
      }
      expect(cambiosDesdeElCierre(cierre, calificar(evaluacion))).toEqual(['DL'])
    },
  )

  it('sin baremo no hay totales que conservar', () => {
    expect(fotografiar(calificar(guardada({ edad: 85 })))).toBeNull()
  })
})

describe('copia de seguridad', () => {
  it('sin contraseña se abre igual que se escribió', async () => {
    const evaluaciones = [guardada(), guardada({ persona: 'P-002', nacimiento: '1971-03-01' })]
    const { nombre, texto } = await escribirCopia(evaluaciones, null)
    expect(nombre).toMatch(/^copia-banfe2-\d{4}-\d{2}-\d{2}\.json$/)
    expect(await abrirCopia(leerArchivo(texto), null)).toEqual(evaluaciones)
  })

  it('se abren las de la versión anterior, con contraseña o sin ella', async () => {
    const { detalle: _, corregidas: __, ...antigua } = guardada()
    const esperada = guardada({ ...antigua, detalle: {}, corregidas: [] })
    const cabecera = { formato: 'copia-banfe2', version: 1, creada: '2026-12-22T10:00:00.000Z' }
    const cifrado = await cifrar(
      JSON.stringify([antigua]),
      'cañón 27',
      'copia-banfe2/1/2026-12-22T10:00:00.000Z',
    )
    const abierta = JSON.stringify({ ...cabecera, cifrado: null, evaluaciones: [antigua] })
    const cerrada = JSON.stringify({ ...cabecera, cifrado })
    expect(await abrirCopia(leerArchivo(abierta), null)).toEqual([esperada])
    expect(await abrirCopia(leerArchivo(cerrada), 'cañón 27')).toEqual([esperada])
  })

  it('con contraseña no deja leer nada sin ella', async () => {
    const evaluaciones = [guardada({ persona: 'P-SECRETO-1' })]
    const { nombre, texto } = await escribirCopia(evaluaciones, 'cañón 27')
    expect(nombre).toMatch(/-cifrada\.json$/)
    expect(texto).not.toMatch(/SECRETO|naturales|stroop/)

    const archivo = leerArchivo(texto)
    expect(await abrirCopia(archivo, 'cañón 27')).toEqual(evaluaciones)
    // La misma contraseña escrita con las tildes descompuestas, como hace macOS.
    expect(await abrirCopia(archivo, 'cañón 27'.normalize('NFD'))).toEqual(evaluaciones)
    await expect(abrirCopia(archivo, 'cañon 27')).rejects.toBeInstanceOf(ClaveIncorrecta)
    await expect(abrirCopia({ ...archivo, creada: '2020-01-01' }, 'cañón 27')).rejects.toBeInstanceOf(
      ClaveIncorrecta,
    )
  })

  it.each([
    ['no es JSON', 'hola', /no se puede leer/],
    ['es otro archivo', '{"formato":"otro"}', /no es una copia de seguridad de esta aplicación/],
    ['es una lista', '[]', /no es una copia de seguridad de esta aplicación/],
    ['es de una versión posterior', '{"formato":"copia-banfe2","creada":"2030-01-01","version":3}', /versión más nueva/], // revision: permitido
  ])('rechaza un archivo que %s', (_, texto, motivo) => {
    expect(() => leerArchivo(texto)).toThrow(motivo)
  })

  it('si una evaluación está dañada, no importa ninguna y dice cuál es', async () => {
    const { texto } = await escribirCopia([guardada(), guardada({ edad: -3 })], null)
    await expect(abrirCopia(leerArchivo(texto), null)).rejects.toThrow(
      'La evaluación 2 de la copia está dañada: la edad no es válida',
    )
  })

  it('la revisión previa a subir la reconoce por su nombre y por su contenido', async () => {
    for (const clave of [null, 'clave']) {
      const { nombre, texto } = await escribirCopia([guardada()], clave)
      expect(revisarNombre(nombre)).toHaveLength(1)
      expect(revisarContenido('notas.txt', texto)).not.toHaveLength(0)
    }
  })
})

describe('importar', () => {
  const antigua = guardada({ id: 'a', modificada: '2026-12-01T00:00:00.000Z' })
  const reciente = { ...antigua, edad: 56, modificada: '2026-12-02T00:00:00.000Z' }
  const nueva = guardada({ id: 'b' })

  it('separa las nuevas, las iguales y las distintas', () => {
    const plan = planearImportacion([reciente, nueva], [antigua])
    expect(plan).toEqual({
      nuevas: [nueva],
      iguales: [],
      distintas: [{ copia: reciente, navegador: antigua }],
    })
    expect(planearImportacion([antigua], [antigua]).iguales).toEqual([antigua])
  })

  it.each([
    ['reciente', [reciente], [antigua], ['a']],
    ['reciente', [antigua], [reciente], []],
    ['copia', [antigua], [reciente], ['a']],
    ['navegador', [reciente], [antigua], []],
  ] as const)('con el criterio «%s» escribe lo justo', (criterio, copia, navegador, esperadas) => {
    const escritas = resolverImportacion(planearImportacion(copia, navegador), criterio)
    expect(escritas.map(({ id }) => id)).toEqual(esperadas)
  })
})
