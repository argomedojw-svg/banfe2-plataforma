import { expect, test } from './ayudas'

test('las tarjetas se recuerdan: la que no se sabía vuelve hoy; las demás, mañana', async ({
  page,
}) => {
  await page.goto('/#/aprender/tarjetas?de=suma')
  await expect(page.getByText('6 nuevas')).toBeVisible()
  await page.getByRole('button', { name: 'Empezar' }).click()

  const pregunta = page.locator('.tarjeta-de-repaso h2')
  const ver = page.getByRole('button', { name: 'Ver la respuesta' })
  await expect(pregunta).toHaveText('Di la consigna completa, como si tuvieras a la persona delante.')
  await expect(pregunta).toBeFocused()
  await ver.click()
  await expect(page.locator('.respuesta-de-tarjeta')).toContainText('Comenzando desde el uno')
  // Con el foco en la tarjeta, los números responden.
  await page.keyboard.press('1')
  await expect(page.getByText('6 tarjetas por delante')).toBeVisible()
  for (let quedan = 6; quedan > 0; quedan -= 1) {
    await ver.click()
    await page.getByRole('button', { name: /La sabía/ }).click()
  }
  await expect(page.getByRole('heading', { name: 'Terminaste por ahora' })).toBeFocused()
  await expect(page.getByText('Recordaste 5 a la primera')).toBeVisible()

  await page.reload()
  await expect(page.getByText('Por hoy no queda ninguna')).toBeVisible()
  await expect(page.getByText(/La próxima vuelve el/)).toBeVisible()
  await expect(page.getByRole('row', { name: /Criterios/ })).toContainText('3 de 3')
})

test('una pregunta fallada con seguridad queda en «Mis errores» y en «Para repetir»', async ({
  page,
}) => {
  await page.goto('/#/aprender/preguntas?de=fluidez')
  await page.getByRole('button', { name: 'Contestar 2' }).click()
  const elegir = (texto: string) =>
    page.locator('.respuestas-posibles button', { hasText: texto }).click()
  const seguridad = (nombre: string) => page.getByRole('button', { name: nombre }).click()
  const fallar = async () => {
    const esLaDeLosPalotes = (await page.locator('h2').innerText()).includes('palotes')
    await elegir(esLaDeLosPalotes ? 'Sí, si solo te interesan' : 'Un acierto en los dos casos')
    await seguridad('Con seguridad')
    await expect(page.getByText('No es esa.')).toBeVisible()
    await expect(page.getByText('La diste por segura.')).toBeVisible()
  }
  await fallar()
  await page.getByRole('button', { name: 'Siguiente pregunta' }).click()
  await fallar()
  await page.getByRole('button', { name: 'Ver cómo te fue' }).click()
  await expect(page.getByRole('heading', { name: 'Acertaste 0 de 2' })).toBeFocused()

  await page.goto('/#/aprender')
  await expect(page.getByText('2 errores por corregir y 61 sin contestar')).toBeVisible()
  await page.goto('/#/practicar')
  await expect(page.getByRole('region', { name: 'Para repetir' })).toContainText(
    'Una línea por palabra',
  )
})
