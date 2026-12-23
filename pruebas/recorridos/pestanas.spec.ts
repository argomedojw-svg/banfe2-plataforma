import type { BrowserContext, Page } from '@playwright/test'
import { casilla, crear, expect, guardado, test } from './ayudas'

/** La misma evaluación en otra pestaña del mismo navegador. */
async function abrirOtra(context: BrowserContext, page: Page): Promise<Page> {
  const otra = await context.newPage()
  await otra.goto(page.url())
  await expect(otra.getByRole('navigation', { name: 'Subpruebas' })).toBeVisible()
  return otra
}

test('lo que se escribe en una pestaña aparece en la otra', async ({ page, context }) => {
  await crear(page, { persona: 'P-001', edad: 30, escolaridad: 12 })
  await guardado(page)
  const otra = await abrirOtra(context, page)
  await casilla(page, 'laberintos_atravesar').fill('2')
  await expect(casilla(otra, 'laberintos_atravesar')).toHaveValue('2')
  await casilla(otra, 'laberintos_tiempo').fill('40')
  await expect(casilla(page, 'laberintos_tiempo')).toHaveValue('40')
})

test('si dos pestañas cambian lo mismo a la vez, ninguna pisa a la otra', async ({
  page,
  context,
}) => {
  // Sin el canal entre pestañas, cada una sigue con la versión que leyó al abrirse.
  await context.addInitScript(() => {
    BroadcastChannel.prototype.postMessage = () => undefined
  })
  await crear(page, { persona: 'P-002', edad: 30, escolaridad: 12 })
  await guardado(page)
  const otra = await abrirOtra(context, page)
  await casilla(page, 'laberintos_atravesar').fill('2')
  await guardado(page)
  await casilla(otra, 'laberintos_atravesar').fill('3')
  await expect(otra.getByRole('alert')).toContainText('cambió o se borró en otra pestaña')

  await otra.getByRole('button', { name: 'Quedarme con lo guardado' }).click()
  await expect(casilla(otra, 'laberintos_atravesar')).toHaveValue('2')

  await casilla(page, 'laberintos_atravesar').fill('4')
  await guardado(page)
  await casilla(otra, 'laberintos_atravesar').fill('5')
  await otra.getByRole('button', { name: 'Quedarme con lo de esta pestaña' }).click()
  await guardado(otra)
  await page.reload()
  await expect(casilla(page, 'laberintos_atravesar')).toHaveValue('5')
})
