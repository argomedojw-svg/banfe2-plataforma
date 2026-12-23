import type { Page } from '@playwright/test'
import { expect, test } from './ayudas'
import {
  aprender,
  boton,
  calificar,
  decidir,
  salePerfecto,
  totalesDeLaDemostracion,
  type Aprendido,
} from './practica'

/** Los ejemplos que no se recorren después en un reto. */
const OTROS = [
  'senalamiento/lucia',
  'senalamiento/octavio',
  'ordenamiento/valeria',
  'ordenamiento/norma',
  'visoespacial/paola',
  'visoespacial/gonzalo',
  'resta/irene',
  'resta/joaquin',
  'suma/hugo',
  'suma/aurelio',
  'stroop-a/natalia',
  'stroop-a/carmen',
  'stroop-b/sergio',
  'stroop-b/alma',
  'semanticas/julia',
  'semanticas/esteban',
  'fluidez/daniela',
  'fluidez/marta',
  'refranes/pablo',
  'refranes/ximena',
  'juego/rodrigo',
  'juego/abril',
  'hanoi/martin',
  'hanoi/zoe',
  'metamemoria/clara',
  'metamemoria/amparo',
]

for (const ruta of OTROS) {
  test(`${ruta}: la demostración y la guiada llegan al final`, async ({ page }) => {
    const { respuestas } = await aprender(page, ruta)
    expect(Object.keys(respuestas).length).toBeGreaterThan(3)
  })
}

test('un reto de señalamiento hecho como en la demostración sale perfecto', async ({ page }) => {
  await page.clock.install()
  const ruta = 'senalamiento/tomas'
  const aprendido = await aprender(page, ruta)
  const [pie] = await totalesDeLaDemostracion(page, ruta)
  // El orden sale de los números escritos junto a cada figura de la lámina.
  const orden = await page.locator('.lamina-numerada li').evaluateAll((lugares) => {
    const senaladas: number[] = []
    lugares.forEach((lugar, i) => {
      for (const n of lugar.textContent.split(',')) if (n.trim()) senaladas[Number(n) - 1] = i
    })
    return senaladas
  })
  expect(orden).toHaveLength(21)

  await page.goto(`/#/practicar/${ruta}/reto`)
  await decidir(page, aprendido)
  await page.locator('.instruccion .boton-principal').click()
  await boton(page, 'Poner en marcha').click()
  await page.clock.fastForward(Number(pie!['Tiempo']) * 1000)
  await boton(page, 'Detener').click()
  const lamina = page.locator('.lamina-numerada li button')
  // Uno de más, para deshacerlo.
  for (const lugar of [...orden, 0]) await lamina.nth(lugar).click()
  await boton(page, 'Quitar el último').click()
  await boton(page, 'Calificar').click()
  await calificar(
    page,
    ['Perseveraciones', 'Omisiones', 'Aciertos (máx. 25)', 'Tiempo'].map((una) => pie![una]!),
  )
  await salePerfecto(page)
})

/**
 * «Lista 2, ensayo 1», o «Ensayo 1» si solo hay una lista → lo que dijo, en orden. Lo que no está
 * impreso en la hoja va sin nombre.
 */
async function leerEnsayos(page: Page) {
  return page.locator('.tabla-de-ensayos').evaluateAll((tablas) => {
    const ensayos: Record<string, (string | null)[]> = {}
    for (const tabla of tablas) {
      const filas = [...tabla.querySelectorAll('tbody tr:not([data-cifras])')]
      for (const [i, celda] of [...tabla.querySelectorAll('thead th')].entries()) {
        const dicho: (string | null)[] = []
        for (const fila of filas) {
          const nombre = fila.querySelector('th span')!.firstChild!.textContent!.trim()
          // Lo que no está impreso se escribe a mano, en azul.
          const impresa = !fila.querySelector('th')!.classList.contains('anotado')
          for (const n of fila.querySelectorAll('td')[i]!.textContent.split(',')) {
            if (n.trim()) dicho[Number(n) - 1] = impresa ? nombre : null
          }
        }
        const lista = tabla.querySelector('caption')!.textContent
        const n = celda.textContent
        ensayos[tablas.length > 1 ? `${lista}, ensayo ${n}` : `Ensayo ${n}`] = dicho
      }
    }
    return ensayos
  })
}

/** Las filas de cifras de una tabla de ensayos: «Predicción», «Total» y «Error». */
const leerCifras = (page: Page) =>
  page
    .locator('.tabla-de-ensayos tr[data-cifras]')
    .evaluateAll((filas) =>
      filas.map((fila) => [...fila.querySelectorAll('td')].map((celda) => celda.textContent)),
    )

/** Un reto con varios ensayos: se oye o se mira, se anota en la columna abierta y se decide. */
async function hacerRetoDeEnsayos(page: Page, ruta: string, ajeno: string, aprendido: Aprendido) {
  const pies = await totalesDeLaDemostracion(page, ruta)
  const ensayos = await leerEnsayos(page)
  const [predicciones, ...cifras] = await leerCifras(page)
  await page.goto(`/#/practicar/${ruta}/reto`)
  await expect(page.locator('.instruccion')).toBeVisible()
  while ((await page.locator('.totales-del-reto').count()) === 0) {
    if (await page.locator('.respuestas-posibles').count()) {
      await decidir(page, aprendido)
      continue
    }
    const donde = await page.locator('.mesa header .secundario').innerText()
    // Lo que predice se anota antes de leerle la lista.
    const predice = page.getByRole('textbox', { name: `Predicción, ${donde.toLowerCase()}` })
    if (predicciones) await predice.fill(predicciones[Number(donde.split(' ')[1]) - 1]!)
    await page.locator('.instruccion .boton-principal').click()
    await page.clock.fastForward(60_000)
    await expect(page.getByText('Terminó.')).toBeVisible()
    for (const nombre of ensayos[donde]!) {
      await boton(page, nombre === null ? ajeno : new RegExp(`^Anotar ${nombre}\\.`)).click()
    }
    await page.locator('.instrumentos .boton-principal').click()
  }
  await calificar(page, [...cifras.flat(), ...pies.flatMap((pie) => Object.values(pie))])
}

test('un reto de ordenamiento hecho como en la demostración sale perfecto', async ({ page }) => {
  await page.clock.install()
  const ruta = 'ordenamiento/bruno'
  const aprendido = await aprender(page, ruta)
  await hacerRetoDeEnsayos(page, ruta, 'Palabra que no está en la lista', aprendido)
  await salePerfecto(page)
})

test('un reto de memoria visoespacial hecho como en la demostración sale perfecto', async ({
  page,
}) => {
  await page.clock.install()
  const ruta = 'visoespacial/emilia'
  const aprendido = await aprender(page, ruta)
  await hacerRetoDeEnsayos(page, ruta, 'Figura que no está en la lista', aprendido)
  await salePerfecto(page)
})

/** Pone en marcha a la persona y el cronómetro, que son dos pulsaciones. */
async function empezar(page: Page) {
  await page.locator('.instruccion .boton-principal').click()
  await boton(page, 'Poner en marcha').click()
}

/** Lo que marca el cronómetro. */
async function segundosDelReloj(page: Page): Promise<number> {
  const [, minutos, segundos] = /(\d+):(\d+)/.exec(await page.locator('.reloj').innerText())!
  return Number(minutos) * 60 + Number(segundos)
}

/** Las decisiones que haya hasta que la persona vuelva a ponerse en marcha, o hasta calificar. */
async function decidirTodo(page: Page, aprendido: Aprendido) {
  await expect(page.locator('.instruccion, .totales-del-reto').first()).toBeVisible()
  while (await page.locator('.respuestas-posibles').count()) await decidir(page, aprendido)
}

/** Lo anotado en cada serie de la hoja, casilla por casilla. */
const leerSeries = (page: Page) =>
  page
    .locator('.fila-de-casillas')
    .evaluateAll((filas) =>
      filas.map((fila) =>
        [...fila.querySelectorAll('b')].map((una) => una.lastChild?.textContent ?? ''),
      ),
    )

async function anotarSerie(page: Page, dichas: readonly string[]) {
  const casillas = page.locator('.fila-de-casillas input')
  for (const [i, dicha] of dichas.entries()) if (dicha) await casillas.nth(i).fill(dicha)
}

test('un reto de resta en el que hay que detener a la persona sale perfecto', async ({ page }) => {
  await page.clock.install()
  const ruta = 'resta/teresa'
  const aprendido = await aprender(page, ruta)
  const pies = await totalesDeLaDemostracion(page, ruta)
  const series = await leerSeries(page)
  expect(pies.map((pie) => pie['Tiempo'])).toEqual(['58', '300'])

  await page.goto(`/#/practicar/${ruta}/reto`)
  for (const [i, pie] of pies.entries()) {
    await decidirTodo(page, aprendido)
    await empezar(page)
    await page.clock.fastForward(Number(pie['Tiempo']) * 1000)
    // La segunda no termina: a los cinco minutos se la detiene, y con ella el cronómetro.
    await boton(page, i === 0 ? 'Detener' : 'Detener a la persona').click()
    await anotarSerie(page, series[i]!)
    await page.locator('.instrumentos .boton-principal').click()
  }
  await decidirTodo(page, aprendido)
  const cuentas = pies.flatMap((pie) => Object.values(pie).slice(0, 2))
  await calificar(page, [...cuentas, ...pies.map((pie) => pie['Tiempo']!)])
  await salePerfecto(page)
})

test('un reto de suma anotado solo con el teclado sale perfecto', async ({ page }) => {
  await page.clock.install()
  const ruta = 'suma/renata'
  const aprendido = await aprender(page, ruta)
  const [pie] = await totalesDeLaDemostracion(page, ruta)
  const [dichas] = await leerSeries(page)

  await page.goto(`/#/practicar/${ruta}/reto`)
  await decidirTodo(page, aprendido)
  await empezar(page)
  await page.clock.fastForward(Number(pie!['Tiempo']) * 1000)
  // Nadie le dijo dónde acaba la suma: hay que pararla.
  await boton(page, 'Detener a la persona').click()
  // Intro sobre una casilla vacía escribe el número impreso y pasa a la siguiente.
  await page.locator('.fila-de-casillas input').first().focus()
  const impresos = await page.locator('.fila-de-casillas button').allInnerTexts()
  for (const [i, dicha] of dichas!.entries()) {
    if (dicha !== impresos[i]) await page.keyboard.type(dicha)
    await page.keyboard.press('Enter')
  }
  await page.locator('.instrumentos .boton-principal').click()
  await decidirTodo(page, aprendido)
  await calificar(page, Object.values(pie!))
  await salePerfecto(page)
})

/** Dónde hay una X en la clave, contando por columnas. */
const leerEquis = (page: Page) =>
  page.locator('.tabla-stroop').evaluate((tabla) => {
    const equis: number[] = []
    tabla.querySelectorAll('tbody').forEach((mitad, m) => {
      const [, ...filas] = mitad.querySelectorAll('tr')
      filas.forEach((fila, f) => {
        fila.querySelectorAll('td').forEach((celda, c) => {
          if (celda.querySelector('[data-marca="error"]')) equis.push((m * 7 + c) * 6 + f)
        })
      })
    })
    return equis.sort((a, b) => a - b)
  })

/** «Aciertos, tiempo, Stroop, no Stroop» en la hoja; el tiempo se pide al final. */
const totalesDeStroop = (pie: Record<string, string | null>) => {
  const [aciertos, tiempo, stroop, noStroop] = Object.values(pie)
  return [stroop!, noStroop!, aciertos!, tiempo!]
}

test('un reto de la forma A con una respuesta a medias sale perfecto', async ({ page }) => {
  await page.clock.install()
  const ruta = 'stroop-a/ivan'
  const aprendido = await aprender(page, ruta)
  const [pie] = await totalesDeLaDemostracion(page, ruta)
  const equis = await leerEquis(page)
  expect(equis).toHaveLength(6)

  await page.goto(`/#/practicar/${ruta}/reto`)
  await decidirTodo(page, aprendido)
  await empezar(page)
  await page.clock.fastForward(Number(pie!['Tiempo']) * 1000)
  await boton(page, 'Detener').click()
  for (const indice of equis) await page.locator(`[data-indice="${indice}"]`).click()
  // Una de más, que se quita con otra pulsación.
  await page.locator('[data-indice="0"]').click()
  await page.locator('[data-indice="0"]').click()
  await page.locator('.instrumentos .boton-principal').click()
  await decidirTodo(page, aprendido)
  await calificar(page, totalesDeStroop(pie!))
  await salePerfecto(page)
})

test('un reto de la forma B avisando de cada columna a tiempo sale perfecto', async ({ page }) => {
  await page.clock.install()
  const ruta = 'stroop-b/rogelio'
  const aprendido = await aprender(page, ruta)
  const [pie] = await totalesDeLaDemostracion(page, ruta)
  const equis = await leerEquis(page)

  await page.goto(`/#/practicar/${ruta}/reto`)
  await decidirTodo(page, aprendido)
  await empezar(page)
  for (let columna = 2; columna <= 14; columna += 1) {
    const aviso = page.getByRole('group', { name: `Avisar de la columna ${columna}` })
    const dice = boton(page, columna % 2 ? '«Leer»' : '«Color»')
    await expect(aviso).toBeVisible()
    while (await dice.isDisabled()) await page.clock.fastForward(1000)
    await dice.click()
  }
  await expect(page.getByText('Ya avisaste de las catorce columnas.')).toBeVisible()
  // Mientras se avisa, el reloj de verdad también corre: se completa lo que falte.
  await page.clock.fastForward((Number(pie!['Tiempo']) - (await segundosDelReloj(page))) * 1000)
  await boton(page, 'Detener').click()
  for (const indice of equis) await page.locator(`[data-indice="${indice}"]`).click()
  await page.locator('.instrumentos .boton-principal').click()
  await decidirTodo(page, aprendido)
  await calificar(page, totalesDeStroop(pie!))
  await salePerfecto(page)
})

test('un reto de semánticas con una categoría repetida sale perfecto', async ({ page }) => {
  await page.clock.install()
  const ruta = 'semanticas/leo'
  const aprendido = await aprender(page, ruta)
  const [pie] = await totalesDeLaDemostracion(page, ruta)
  // Por grupo: la columna que lleva puntos, o el grupo con el que se junta.
  const filas = await page.locator('.cuadro-de-tipos tbody tr').evaluateAll((unas) =>
    unas.map((fila) => {
      const celdas = [...fila.querySelectorAll('td')].map((celda) => celda.textContent)
      const junta = /con el (\d+)/.exec(celdas[0]!)
      return { tipo: junta ? -1 : celdas.findIndex(Boolean), junta: junta?.[1] ?? null }
    }),
  )
  const tachados = await page
    .locator('.grupos-semanticos s')
    .evaluateAll((unos) => unos.map((uno) => uno.firstChild!.textContent!))
  expect(tachados).toEqual(['lagartija'])
  expect(filas.map(({ junta }) => junta).filter(Boolean)).toEqual(['1'])

  await page.goto(`/#/practicar/${ruta}/reto`)
  await decidirTodo(page, aprendido)
  await empezar(page)
  await page.clock.fastForward(300_000)
  await boton(page, 'Detener a la persona').click()
  for (const [i, { tipo }] of filas.entries()) {
    if (tipo < 0) continue
    const nombre = ['concreta', 'funcional', 'abstracta'][tipo]!
    await page.getByRole('button', { name: `Grupo ${i + 1}, ${nombre}` }).click()
  }
  for (const animal of tachados) await boton(page, `Tachar la ${animal}`).click()
  await page.locator('.instrumentos .boton-principal').click()
  await decidirTodo(page, aprendido)
  for (const [i, { junta }] of filas.entries()) {
    if (junta) await page.getByLabel(`El grupo ${i + 1} se junta con`).selectOption(`el ${junta}`)
  }
  await calificar(page, Object.values(pie!).map((una) => una!))
  await salePerfecto(page)
})

test('un reto de fluidez con intrusiones y una repetición sale perfecto', async ({ page }) => {
  await page.clock.install()
  const ruta = 'fluidez/simon'
  const aprendido = await aprender(page, ruta)
  const [pie] = await totalesDeLaDemostracion(page, ruta)
  const marcas = await page
    .locator('.lineas-de-verbos > li:not([data-vacia])')
    .evaluateAll((lineas) =>
      lineas.map((linea) => linea.querySelector('b .solo-lector')?.textContent.slice(2) ?? null),
    )
  expect(marcas.filter(Boolean)).toEqual(['intrusión', 'perseveración', 'intrusión'])

  await page.goto(`/#/practicar/${ruta}/reto`)
  await decidirTodo(page, aprendido)
  await empezar(page)
  await page.clock.fastForward(60_000)
  await boton(page, 'Detener a la persona').click()
  for (const [i, marca] of marcas.entries()) {
    const linea = page.getByRole('group', { name: new RegExp(`^Línea ${i + 1},`) })
    if (marca) await linea.getByRole('button', { name: marca, exact: true }).click()
  }
  await page.locator('.instrumentos .boton-principal').click()
  await calificar(page, Object.values(pie!).map((una) => una!))
  await salePerfecto(page)
})

test('un reto de refranes que se suspende a los cinco minutos sale perfecto', async ({ page }) => {
  await page.clock.install()
  const ruta = 'refranes/ofelia'
  const aprendido = await aprender(page, ruta)
  const [pie] = await totalesDeLaDemostracion(page, ruta)
  const letras = await page
    .locator('.refranes > li')
    .evaluateAll((unos) => unos.map((uno) => uno.querySelector('.marca')?.textContent ?? null))
  expect(letras).toEqual(['a', 'c', 'b', 'b', null])

  await page.goto(`/#/practicar/${ruta}/reto`)
  await decidirTodo(page, aprendido)
  await empezar(page)
  await page.clock.fastForward(300_000)
  await boton(page, 'Detener a la persona').click()
  const refranes = page.locator('.refranes > li')
  for (const [i, letra] of letras.entries()) {
    if (letra) await refranes.nth(i).getByRole('button').nth('abc'.indexOf(letra)).click()
  }
  await page.locator('.instrumentos .boton-principal').click()
  await calificar(page, Object.values(pie!).map((una) => una!))
  await salePerfecto(page)
})

test('un reto del juego de cartas con el total negativo sale perfecto', async ({ page }) => {
  await page.clock.install()
  const ruta = 'juego/eugenia'
  const aprendido = await aprender(page, ruta)
  const [pie] = await totalesDeLaDemostracion(page, ruta)
  // «12: fila 5 y C» → la fila de la carta y si trajo castigo.
  const anotadas = await page.locator('.hoja-juego .tabla-de-juego > .solo-lector').innerText()
  const jugadas = [...anotadas.matchAll(/\d+: fila (\d)( y C)?/g)].map(([, fila, castigo]) => ({
    fila: fila!,
    castigo: Boolean(castigo),
  }))
  expect(jugadas).toHaveLength(44)
  const celdas = (selector: string) =>
    page.locator(`.cuentas-de-juego ${selector}`).allInnerTexts()
  const cartas = await celdas('tbody td:nth-of-type(1)')
  const castigos = await celdas('tbody td:nth-of-type(3)')
  const [tomadas, ganados, , perdidos] = await celdas('tfoot td')
  const total = Object.values(pie!)[0]!
  expect(total).toBe('−12')

  await page.goto(`/#/practicar/${ruta}/reto`)
  await decidirTodo(page, aprendido)
  await empezar(page)
  const filas = page.getByRole('group', { name: 'Fila de la carta que tomó' })
  for (const { fila, castigo } of jugadas) {
    await filas.getByRole('button', { name: fila, exact: true }).click()
    if (castigo) await filas.getByRole('button', { name: /^C,/ }).click()
  }
  // El reloj de verdad corre mientras se anota: se completa lo que falte para los cinco minutos.
  await page.clock.fastForward((300 - (await segundosDelReloj(page))) * 1000)
  await boton(page, 'Detener a la persona').click()
  await page.locator('.instrumentos .boton-principal').click()
  await decidirTodo(page, aprendido)
  await calificar(page, [
    ...cartas,
    ...castigos,
    tomadas!,
    ganados!,
    perdidos!,
    ...Object.values(pie!).map((una) => una!),
  ])
  await salePerfecto(page)
})

test('un reto de la torre de Hanoi que se suspende a los cuatro minutos sale perfecto', async ({
  page,
}) => {
  await page.clock.install()
  const ruta = 'hanoi/raul'
  const aprendido = await aprender(page, ruta)
  await totalesDeLaDemostracion(page, ruta)
  const tareas = await page.locator('.problema-de-hanoi').evaluateAll((problemas) =>
    problemas.map((problema) => {
      const [tiempo, errores] = [...problema.querySelectorAll('dd')].map((una) => una.textContent)
      const cuentas = [...problema.querySelectorAll('li > b')].map((una) => una.textContent)
      const rayas = [...problema.querySelectorAll('.palotes .solo-lector')].map((una) =>
        parseInt(una.textContent),
      )
      return { rayas, cuentas: [...cuentas, errores!], tiempo: tiempo! }
    }),
  )
  expect(tareas.map(({ tiempo }) => tiempo)).toEqual(['72', '240'])

  await page.goto(`/#/practicar/${ruta}/reto`)
  for (const [i, { rayas, tiempo }] of tareas.entries()) {
    await decidirTodo(page, aprendido)
    await empezar(page)
    await page.clock.fastForward(Number(tiempo) * 1000)
    // La segunda no termina: se le retira la torre al cumplirse el tiempo.
    await boton(page, i === 0 ? 'Detener' : 'Detener a la persona').click()
    const problema = page.getByRole('group', { name: `Problema con ${i + 3} discos` })
    for (const [fila, cuantas] of rayas.entries()) {
      const anadir = problema.getByRole('button', { name: /^Añadir una raya/ }).nth(fila)
      for (let n = 0; n < cuantas; n += 1) await anadir.click()
    }
    // Una de más, que se quita.
    await problema.getByRole('button', { name: /^Añadir una raya/ }).first().click()
    await problema.getByRole('button', { name: /^Quitar una raya de Movimientos/ }).click()
    await page.locator('.instrumentos .boton-principal').click()
  }
  await decidirTodo(page, aprendido)
  await calificar(page, [
    ...tareas.flatMap(({ cuentas }) => cuentas),
    ...tareas.map(({ tiempo }) => tiempo),
  ])
  await salePerfecto(page)
})

test('un reto de metamemoria con una palabra ajena que se repite sale perfecto', async ({
  page,
}) => {
  await page.clock.install()
  const ruta = 'metamemoria/nicolas'
  const aprendido = await aprender(page, ruta)
  await hacerRetoDeEnsayos(page, ruta, 'Palabra que no está en la lista', aprendido)
  await salePerfecto(page)
})
