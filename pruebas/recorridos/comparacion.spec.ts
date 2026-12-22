import { CASO, crear, expect, guardado, rellenar, test } from './ayudas'

test('dos evaluaciones de la misma persona se comparan con sus cautelas', async ({ page }) => {
  await crear(page, { persona: 'P-001', edad: 55, escolaridad: 17, fecha: '2026-03-04' })
  await rellenar(page, CASO.naturales)
  await guardado(page)
  // El código es el mismo aunque se escriba en minúscula. Cumplió años: cambia de grupo.
  await crear(page, { persona: 'p-001', edad: 56, escolaridad: 17, fecha: '2026-11-20' })
  await rellenar(page, { ...CASO.naturales, cartas_aciertos: 40 })
  await guardado(page)

  await page.goto('/#/resultados')
  await page.getByRole('link', { name: 'Comparar las dos últimas' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('P-001')
  await expect(page.getByText('Un cambio no prueba una mejora ni un deterioro')).toBeVisible()
  await expect(page.getByText('El manual no da el error estándar de medida')).toBeVisible()
  await expect(page.locator('p', { hasText: 'Cambió el grupo normativo' })).toContainText(
    'de 31 a 55 años, escolaridad 10 a 24 a 56 a 65 años, escolaridad 10 a 24',
  )

  const dorsolateral = page.getByRole('row', { name: /^Dorsolateral/ })
  await expect(dorsolateral.locator('.recuadro').first()).toContainText('Antes: 58')
  await expect(dorsolateral.locator('.recuadro').last()).toContainText('Después:')
  const aciertos = page.getByRole('row', { name: /^Aciertos 19 40/ })
  await expect(aciertos.locator('.cambia').first()).toHaveText('40')
})

test('la comparación pone primero la más antigua, en cualquier orden de la dirección', async ({
  page,
}) => {
  await crear(page, { persona: 'P-002', edad: 30, escolaridad: 12, fecha: '2026-01-10' })
  const antigua = page.url().split('/').at(-1)
  await crear(page, { persona: 'P-002', edad: 30, escolaridad: 12, fecha: '2026-06-10' })
  const nueva = page.url().split('/').at(-1)
  for (const [a, b] of [
    [antigua, nueva],
    [nueva, antigua],
  ]) {
    await page.goto(`/#/resultados/${a}/comparar/${b}`)
    await expect(page.getByText('Antes 10 de enero de 2026')).toBeVisible()
    await expect(page.getByText('Después 10 de junio de 2026')).toBeVisible()
  }
})

test('no se comparan personas distintas', async ({ page }) => {
  await crear(page, { persona: 'P-003', edad: 30, escolaridad: 12 })
  const una = page.url().split('/').at(-1)
  await crear(page, { persona: 'P-004', edad: 30, escolaridad: 12 })
  const otra = page.url().split('/').at(-1)
  await page.goto(`/#/resultados/${una}/comparar/${otra}`)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Son de personas distintas')
})
