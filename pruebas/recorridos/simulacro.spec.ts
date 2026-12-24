import { expect, fijarElAzar, test } from './ayudas'
import { aplicarSinMirar } from './practica'

test('un simulacro de 6 a 7 años, de la primera subprueba a la hoja de resumen', async ({
  page,
}) => {
  test.slow()
  await fijarElAzar(page)
  await page.clock.install()
  await page.goto('/#/practicar')
  await page.getByRole('link', { name: 'Simulacro completo' }).click()
  await page.getByLabel(/^6 a 7 años/).check()
  await page.getByRole('button', { name: 'Recibir a una persona' }).click()
  await expect(page.getByRole('heading', { name: 'Faltan 9 subpruebas' })).toBeVisible()

  await page.getByRole('link', { name: 'Aplicar Laberintos' }).click()
  await aplicarSinMirar(page)
  // Se puede dejar entre una y otra, y retomarlo desde la lista.
  await page.goto('/#/practicar/simulacro')
  await expect(page.locator('.por-repetir')).toContainText('1 de 9 subpruebas')
  await page.getByRole('link', { name: /^Seguir/ }).click()
  await page.getByRole('link', { name: 'Aplicar Señalamiento autodirigido' }).click()
  for (let faltan = 7; faltan >= 0; faltan -= 1) {
    await aplicarSinMirar(page)
    const siguiente = page.locator('.fin-del-reto > .botones .boton-principal')
    await expect(siguiente).toHaveText(faltan > 0 ? /^Seguir con \d+\. / : 'Ver el resultado')
    await siguiente.click()
    await expect(page.locator('.fin-del-reto')).toHaveCount(0)
  }

  // Un solo movimiento en la torre no tiene código: se decide, como en una evaluación.
  await expect(page.getByRole('heading', { name: 'Falta 1 decisión tuya' })).toBeVisible()
  const llegada = page.locator('.tabla-progreso tbody tr')
  await expect(llegada.last()).toContainText('Falta tu decisión')
  await page.getByRole('button', { name: 'Código 1', exact: true }).click()
  await expect(llegada.last()).not.toContainText('Falta tu decisión')
  await expect(page.getByRole('heading', { name: 'Tu hoja de resumen' })).toBeVisible()
  await page.getByRole('link', { name: 'Ver la comparación de Laberintos' }).click()
  await expect(page.getByRole('link', { name: 'Ver el resultado' })).toBeVisible()

  // La práctica no deja rastro entre las evaluaciones.
  await page.goto('/#/evaluaciones')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Evaluaciones')
  await expect(page.locator('main')).not.toContainText('simulacro')
})
