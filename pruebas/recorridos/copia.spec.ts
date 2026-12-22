import { readFile } from 'node:fs/promises'
import type { Browser, Page } from '@playwright/test'
import { casilla, CASO, crear, expect, guardado, leerTotales, rellenar, test } from './ayudas'

const CLAVE = 'una frase para probar'

/** Descarga la copia y devuelve su nombre y dónde quedó. */
async function descargar(page: Page): Promise<{ nombre: string; ruta: string }> {
  const espera = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Descargar la copia' }).click()
  const descarga = await espera
  await expect(page.getByText(`Se descargó ${descarga.suggestedFilename()}`)).toBeVisible()
  return { nombre: descarga.suggestedFilename(), ruta: await descarga.path() }
}

/** Otro navegador sin nada guardado, como otro equipo. */
async function otroEquipo(browser: Browser, page: Page): Promise<Page> {
  const contexto = await browser.newContext({ viewport: page.viewportSize() })
  const otra = await contexto.newPage()
  await otra.goto(new URL('/#/ajustes', page.url()).href)
  return otra
}

test('la copia lleva una evaluación entera a otro equipo', async ({ page, browser }) => {
  await crear(page, { persona: 'P-001', edad: 55, escolaridad: 17 })
  await rellenar(page, { ...CASO.naturales, refranes_aciertos: 3.5 })
  await page.getByRole('link', { name: 'Ver resultados' }).click()
  await page.getByRole('button', { name: 'Sube', exact: true }).click()
  const totales = await leerTotales(page)
  await guardado(page)

  await page.goto('/#/evaluaciones')
  await expect(page.getByText('Hay 1 evaluación sin copia de seguridad')).toBeVisible()
  await page.getByRole('link', { name: 'Hacer una copia' }).click()
  const { nombre, ruta } = await descargar(page)
  expect(nombre).toMatch(/^copia-banfe2-\d{4}-\d{2}-\d{2}\.json$/)
  await page.goto('/#/evaluaciones')
  await expect(page.getByText('sin copia de seguridad')).toHaveCount(0)

  const otra = await otroEquipo(browser, page)
  await otra.getByLabel('Archivo de copia').setInputFiles(ruta)
  await expect(otra.getByText('1 nueva en este navegador')).toBeVisible()
  await otra.getByRole('button', { name: 'Importar 1 evaluación' }).click()
  await expect(otra.getByText('Listo: 1 evaluación importada')).toBeVisible()
  await otra.goto(new URL('/#/resultados', page.url()).href)
  await otra.getByRole('main').getByRole('link').first().click()
  expect(await leerTotales(otra)).toEqual(totales)
  await expect(otra.getByText('Decidiste:')).toBeVisible()
  await otra.context().close()
})

test('la copia cifrada no enseña nada y solo se abre con su contraseña', async ({
  page,
  browser,
}) => {
  await crear(page, { persona: 'P-777', edad: 30, escolaridad: 12 })
  await casilla(page, 'laberintos_atravesar').fill('2')
  await guardado(page)
  await page.goto('/#/ajustes')
  await page.getByLabel('Cifrar con contraseña').check()
  await page.getByLabel('Contraseña', { exact: true }).fill('corta')
  await page.getByRole('button', { name: 'Descargar la copia' }).click()
  await expect(page.getByText('Usa al menos 8 caracteres')).toBeVisible()
  await page.getByLabel('Contraseña', { exact: true }).fill(CLAVE)
  await page.getByLabel('Repítela').fill(`${CLAVE}.`)
  await page.getByRole('button', { name: 'Descargar la copia' }).click()
  await expect(page.getByText('Las dos contraseñas no coinciden')).toBeVisible()
  await page.getByLabel('Repítela').fill(CLAVE)
  const { nombre, ruta } = await descargar(page)
  expect(nombre).toMatch(/-cifrada\.json$/)
  const texto = await readFile(ruta, 'utf8')
  expect(texto).not.toContain('P-777')
  expect(texto).not.toContain('laberintos')

  const otra = await otroEquipo(browser, page)
  await otra.getByLabel('Archivo de copia').setInputFiles(ruta)
  await otra.getByLabel('Contraseña de esta copia').fill('otra contraseña')
  await otra.getByRole('button', { name: 'Abrir la copia' }).click()
  await expect(otra.getByText('La contraseña no es la de este archivo')).toBeVisible()
  await otra.getByLabel('Contraseña de esta copia').fill(CLAVE)
  await otra.getByRole('button', { name: 'Abrir la copia' }).click()
  await otra.getByRole('button', { name: 'Importar 1 evaluación' }).click()
  await otra.goto(new URL('/#/evaluaciones', page.url()).href)
  await expect(otra.getByRole('link', { name: 'P-777', exact: true })).toBeVisible()
  await otra.context().close()
})

test('al importar una versión distinta se elige con cuál quedarse', async ({ page }) => {
  await crear(page, { persona: 'P-005', edad: 30, escolaridad: 12 })
  await casilla(page, 'laberintos_atravesar').fill('2')
  await guardado(page)
  const registro = page.url()
  await page.goto('/#/ajustes')
  const { ruta } = await descargar(page)
  await page.goto(registro)
  await casilla(page, 'laberintos_atravesar').fill('9')
  await guardado(page)

  await page.goto('/#/ajustes')
  await page.getByLabel('Archivo de copia').setInputFiles(ruta)
  await expect(page.getByText('1 distinta de la que ya tienes')).toBeVisible()
  // Por defecto gana la que se cambió más tarde, que es la de aquí.
  await expect(page.getByText('No hay nada que importar')).toBeVisible()
  await page.getByLabel('La de la copia').check()
  await page.getByRole('button', { name: 'Importar 1 evaluación' }).click()
  await expect(page.getByText('Listo: 1 evaluación importada')).toBeVisible()
  await page.goto(registro)
  await expect(casilla(page, 'laberintos_atravesar')).toHaveValue('2')
})

test('un archivo que no es una copia se rechaza sin tocar nada', async ({ page }) => {
  await page.goto('/#/ajustes')
  await page.getByLabel('Archivo de copia').setInputFiles({
    name: 'otra-cosa.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{"formato":"otro"}'),
  })
  await expect(page.getByText('no es una copia de seguridad de esta aplicación')).toBeVisible()
  await expect(page.getByRole('button', { name: /Importar/ })).toHaveCount(0)
})

test('borrar pide confirmación y dice si hay copia', async ({ page }) => {
  await crear(page, { persona: 'P-006', edad: 30, escolaridad: 12 })
  await guardado(page)
  await page.goto('/#/evaluaciones')
  const borrar = page.getByRole('button', { name: 'Borrar P-006' })
  await borrar.click()
  const dialogo = page.getByRole('dialog', { name: 'Borrar la evaluación de P-006' })
  await expect(dialogo).toContainText('No tiene copia de seguridad: no se podrá recuperar')
  await dialogo.getByRole('button', { name: 'Cancelar' }).click()
  await expect(dialogo).toBeHidden()
  await expect(borrar).toBeFocused()

  await borrar.click()
  await dialogo.getByRole('button', { name: 'Borrar' }).click()
  await expect(page.getByText('Todavía no hay evaluaciones')).toBeVisible()
  await page.reload()
  await expect(page.getByText('Todavía no hay evaluaciones')).toBeVisible()
})
