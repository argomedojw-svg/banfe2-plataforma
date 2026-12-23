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

/** «Lista 2, ensayo 1» → lo que dijo, en orden. Lo que no está impreso en la hoja va sin nombre. */
async function leerEnsayos(page: Page) {
  return page.locator('.tabla-de-ensayos').evaluateAll((tablas) => {
    const ensayos: Record<string, (string | null)[]> = {}
    for (const tabla of tablas) {
      const filas = [...tabla.querySelectorAll('tbody tr')]
      for (const [i, celda] of [...tabla.querySelectorAll('thead th')].entries()) {
        const dicho: (string | null)[] = []
        for (const fila of filas) {
          const nombre = fila.querySelector('th span')!.firstChild!.textContent!.trim()
          const impresa = fila.querySelector('th small') !== null
          for (const n of fila.querySelectorAll('td')[i]!.textContent.split(',')) {
            if (n.trim()) dicho[Number(n) - 1] = impresa ? nombre : null
          }
        }
        ensayos[`${tabla.querySelector('caption')!.textContent}, ensayo ${celda.textContent}`] =
          dicho
      }
    }
    return ensayos
  })
}

/** Un reto con varios ensayos: se oye o se mira, se anota en la columna abierta y se decide. */
async function hacerRetoDeEnsayos(page: Page, ruta: string, ajeno: string, aprendido: Aprendido) {
  const pies = await totalesDeLaDemostracion(page, ruta)
  const ensayos = await leerEnsayos(page)
  await page.goto(`/#/practicar/${ruta}/reto`)
  await expect(page.locator('.instruccion')).toBeVisible()
  while ((await page.locator('.totales-del-reto').count()) === 0) {
    if (await page.locator('.respuestas-posibles').count()) {
      await decidir(page, aprendido)
      continue
    }
    const donde = await page.locator('.mesa header .secundario').innerText()
    await page.locator('.instruccion .boton-principal').click()
    await page.clock.fastForward(60_000)
    await expect(page.getByText('Terminó.')).toBeVisible()
    for (const nombre of ensayos[donde]!) {
      await boton(page, nombre === null ? ajeno : new RegExp(`^Anotar ${nombre}\\.`)).click()
    }
    await page.locator('.instrumentos .boton-principal').click()
  }
  await calificar(
    page,
    pies.flatMap((pie) => Object.values(pie)),
  )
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
