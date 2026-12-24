import { readFileSync } from 'node:fs'
import { test as base, expect, type Page } from '@playwright/test'
import type { Naturales } from '../../src/motor'
import type { DatosBanfe } from '../../src/motor/tipos'

/** Todo recorrido falla si la consola se queja o si la página pide algo a otra dirección. */
export const test = base.extend<{ page: Page }>({
  page: async ({ page, baseURL }, usar) => {
    const quejas: string[] = []
    page.on('console', (mensaje) => quejas.push(`${mensaje.type()}: ${mensaje.text()}`))
    page.on('pageerror', (error) => quejas.push(`error: ${error.message}`))
    page.on('request', (pedido) => {
      const url = pedido.url()
      if (!url.startsWith(`${baseURL}/`) && !url.startsWith('blob:')) quejas.push(`fuera: ${url}`)
    })
    await usar(page)
    expect(quejas).toEqual([])
  },
})

export { expect }

// Node no importa JSON como lo hace Vite: aquí se lee del disco.
const datos = JSON.parse(
  readFileSync(new URL('../../src/datos/banfe2_datos.json', import.meta.url), 'utf8'),
) as DatosBanfe

export const CASO = datos.caso_manual

/** Las mismas personas inventadas en cada pasada: así un fallo se puede repetir. */
export const fijarElAzar = (page: Page) =>
  page.addInitScript(() => {
    let ultimo = 2026
    Math.random = () => {
      ultimo = (ultimo * 16_807) % 2_147_483_647
      return ultimo / 2_147_483_647
    }
  })

interface Persona {
  persona: string
  edad: number
  escolaridad?: number
  fecha?: string
}

/** Crea una evaluación desde el formulario y espera a que se abra su registro. */
export async function crear(page: Page, { persona, edad, escolaridad, fecha }: Persona) {
  await page.goto('/#/evaluaciones/nueva')
  await page.getByLabel('Código de la persona').fill(persona)
  if (fecha) await page.getByLabel('Fecha de evaluación').fill(fecha)
  await page.getByLabel('Edad').fill(`${edad}`)
  if (escolaridad !== undefined) await page.getByLabel('Escolaridad').fill(`${escolaridad}`)
  await page.getByRole('button', { name: 'Crear y registrar' }).click()
  await expect(page.getByRole('navigation', { name: 'Subpruebas' })).toBeVisible()
}

export const casilla = (page: Page, variable: string) =>
  page.locator(`input[data-variable="${variable}"]`)

/** Escribe con el teclado en el orden de la hoja, pasando de casilla con Entrar. */
export async function teclear(page: Page, naturales: Naturales) {
  const casillas = page.locator('input[data-variable]')
  await casillas.first().focus()
  for (let quedan = await casillas.count(); quedan > 0; quedan -= 1) {
    const variable = await page.evaluate(
      () => (document.activeElement as HTMLInputElement).dataset.variable,
    )
    const natural = naturales[variable as keyof Naturales]
    if (natural === undefined) throw new Error(`Falta la natural de ${variable}`)
    await page.keyboard.type(`${natural}`)
    await page.keyboard.press('Enter')
  }
}

/** Pone una evaluación completa sin teclearla: para los recorridos que empiezan después. */
export async function rellenar(page: Page, naturales: Naturales) {
  for (const [variable, natural] of Object.entries(naturales)) {
    await casilla(page, variable).fill(`${natural}`)
  }
}

export const guardado = (page: Page) =>
  expect(page.getByText('Guardado en este navegador')).toBeVisible()

/** Las cuatro filas de la tabla de totales, tal como se leen. */
export async function leerTotales(page: Page): Promise<string[]> {
  const filas = page.getByRole('region', { name: 'Puntuaciones totales' }).locator('tbody tr')
  await expect(filas).toHaveCount(4)
  return Promise.all(
    (await filas.all()).map(async (fila) => {
      const natural = await fila.locator('.total-natural .puntaje').evaluate(soloNumero)
      const normalizada = await fila.locator('.total-escala .puntaje').evaluate(soloNumero)
      return `${natural} → ${normalizada} ${await fila.locator('.total-nivel').innerText()}`
    }),
  )
}

/** El texto visible de un puntaje, sin el nombre que oye el lector de pantalla. */
const soloNumero = (puntaje: Element) =>
  [...puntaje.childNodes]
    .filter((nodo) => nodo.nodeType === Node.TEXT_NODE)
    .map((nodo) => nodo.textContent)
    .join('')
