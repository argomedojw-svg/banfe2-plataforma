import type { Page } from '@playwright/test'
import { expect, fijarElAzar, test } from './ayudas'
import { boton } from './practica'

/** El paso en que se está o, ya corregido, el balance. */
const titulo = (page: Page) => page.locator(':is(.laboratorio, .fin-del-reto) > h2').first()

/** Escribe un número en cada casilla de cada hoja, hasta llegar a la de resumen. */
async function contar(page: Page, siguiente: () => string) {
  const seguir = page.getByRole('button', { name: /^(Siguiente hoja|A la hoja de resumen)$/ })
  while (await seguir.count()) {
    await seguir.click()
    for (const casilla of await page.locator('.cuentas-de-la-hoja .entrada').all()) {
      await casilla.fill(siguiente())
    }
  }
}

/** «3 a 5», «6 o más» o «0»: si el valor cae en esa celda. */
function cabe(celda: string, valor: number) {
  const [desde, hasta] = celda.match(/\d+/g)!.map(Number)
  return valor >= desde! && (celda.includes('más') || valor <= (hasta ?? desde!))
}

test('un protocolo mal calificado se corrige por pasos, y al repetirlo bien coincide', async ({
  page,
}) => {
  await fijarElAzar(page)
  await page.goto('/#/practicar')
  await page.getByRole('link', { name: 'Laboratorio de calificación' }).click()
  await page.getByText('De 16 a 55', { exact: true }).click()
  await boton(page, 'Recibir un protocolo').click()

  // Un grupo que no es se corrige en el momento. Los conteos, al final.
  await page.getByLabel('6 a 7 años').check()
  await boton(page, 'Comprobar').click()
  await expect(page.getByRole('status')).toContainText('No es ese.')
  await boton(page, 'Siguiente hoja').click()
  const hoja = await titulo(page).innerText()
  await page.getByRole('link', { name: 'Laboratorio', exact: true }).click()
  await page.getByRole('link', { name: 'Seguir' }).click()
  await expect(titulo(page)).toHaveText(hoja)
  await page.getByRole('button', { name: /^Grupo/ }).click()
  await contar(page, () => '999')
  await expect(page.getByText('en blanco. Contarán como errores.')).toBeVisible()
  await boton(page, 'Corregir').click()
  await expect(titulo(page)).toHaveText(/^Fallaste en/)
  const paso = (nombre: string) =>
    page.locator('.diferencias > li', { has: page.getByRole('heading', { name: nombre }) })
  const buenas = await paso('Conteo').locator('dd strong').allInnerTexts()
  const grupo = await paso('Tabla').locator('dd strong').first().innerText()
  expect(buenas).toHaveLength(5)

  await page.getByRole('button', { name: /^Calificar otra vez a/ }).click()
  await page.getByLabel(grupo, { exact: true }).check()
  await boton(page, 'Comprobar').click()
  await expect(page.getByRole('status')).toContainText('Correcto.')
  // «2.5, que pasa como 2 o 3»: de un 0.5 exacto valen los dos enteros.
  await contar(page, () => buenas.shift()!.match(/\d+/g)!.at(-1)!)

  let suma = 0
  for (const fila of await page.locator('.por-codificar tbody tr').all()) {
    const natural = Number(await fila.locator('td').first().innerText())
    const celdas = fila.locator('td label')
    const textos = await celdas.allInnerTexts()
    if (textos.length === 0) suma += natural
    else {
      const cual = celdas.nth(textos.findIndex((texto) => cabe(texto, natural)))
      await cual.click()
      suma += Number(await cual.locator('xpath=..').getAttribute('data-codigo'))
    }
  }
  await page.getByText(/^Tabla B-\d+, columna/).click()
  const celda = page.locator('.columna-b tr', { has: page.getByText(`${suma}`, { exact: true }) })
  const normalizada = Number(await celda.locator('td').first().innerText())
  await page.getByLabel('Suma del área').fill(`${suma}`)
  await page.getByLabel('Normalizada').fill(`${normalizada}`)
  const nivel =
    normalizada >= 116 ? 0 : normalizada >= 85 ? 1 : normalizada >= 70 ? 2 : 3
  await page.getByRole('combobox', { name: 'Clasificación' }).selectOption({ index: nivel + 1 })
  await boton(page, 'Corregir').click()
  await expect(titulo(page)).toHaveText('Tu calificación coincide con la clave')

  await page.getByRole('link', { name: 'Volver al laboratorio' }).click()
  await expect(page.getByRole('heading', { level: 2 })).toHaveText([
    'Un protocolo nuevo',
    'En qué paso fallas',
    'Corregidos',
  ])
  await expect(page.locator('.por-repetir li')).toHaveCount(2)
})
