import { casilla, CASO, crear, expect, guardado, leerTotales, rellenar, teclear, test } from './ayudas'

test('de crear la evaluación al resultado y a la cadena de un número', async ({ page }) => {
  await page.goto('/#/evaluaciones/nueva')
  await page.getByLabel('Código de la persona').fill('p-055')
  await page.getByLabel('Edad').fill('55')
  await expect(page.getByRole('status')).toContainText('Falta la escolaridad')
  await page.getByLabel('Escolaridad').fill('17')
  await expect(page.getByRole('status')).toContainText('31 a 55 años, escolaridad 10 a 24')
  await expect(page.getByRole('status')).toContainText('Tablas A-9 y B-10')
  await page.keyboard.press('Enter')

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('P-055')
  await teclear(page, CASO.naturales)
  const panel = page.getByRole('complementary', { name: 'Cálculo en curso' })
  await expect(panel).toContainText('45 puntuaciones registradas de 45')
  await expect(panel.getByRole('row', { name: 'Total' })).toContainText(/364\s*57/)
  await guardado(page)

  await page.getByRole('link', { name: 'Ver resultados' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused()
  const esperados = [
    '193 → 85 Normal',
    '18 → 90 Normal',
    '153 → 58 Alteración severa',
    '364 → 57 Alteración severa',
  ]
  expect(await leerTotales(page)).toEqual(esperados)

  await page.getByRole('button', { name: 'Dorsolateral, normalizada' }).click()
  const origen = page.getByRole('complementary', { name: '¿De dónde sale este número?' })
  await expect(origen).toContainText('153 en la columna «Dorsolateral»: 58')
  await expect(origen).toContainText('Tabla B-10')
  await expect(origen.locator('tr[data-elegida]')).toHaveText('15358')

  await page.getByRole('button', { name: 'Laberintos. Atravesar, código' }).click()
  await expect(origen).toContainText('Tabla A-9')
  await expect(origen.locator('ol li')).not.toHaveCount(0)
  await page.keyboard.press('Escape')
  await expect(origen.locator('ol')).toHaveCount(0)

  await page.reload()
  expect(await leerTotales(page)).toEqual(esperados)
})

test('cerrar protege de cambios y reabrir los permite', async ({ page }) => {
  await crear(page, { persona: 'P-002', edad: 55, escolaridad: 17 })
  await rellenar(page, CASO.naturales)
  await page.getByRole('button', { name: 'Cerrar la evaluación' }).click()
  await expect(page.getByText('Evaluación cerrada')).toBeVisible()
  await expect(casilla(page, 'stroopA_aciertos')).toHaveAttribute('readonly')
  await expect(page.getByRole('button', { name: 'No se aplicó' })).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Cambiar datos' })).toHaveCount(0)

  await page.reload()
  await page.getByRole('button', { name: 'Reabrir para corregir' }).click()
  await expect(casilla(page, 'stroopA_aciertos')).not.toHaveAttribute('readonly')
})

test('un 0.5 exacto deja el resultado abierto hasta decidir', async ({ page }) => {
  await crear(page, { persona: 'P-003', edad: 55, escolaridad: 17 })
  await rellenar(page, { ...CASO.naturales, refranes_aciertos: 3.5 })
  await guardado(page)
  await page.getByRole('link', { name: 'Ver resultados' }).click()

  await expect(page.getByRole('heading', { name: 'Falta 1 decisión tuya' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Prefrontal anterior, normalizada' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Cerrar la evaluación' })).toHaveCount(0)
  const decision = page.getByRole('group', { name: /0\.5 exacto en Selección de refranes/ })
  await expect(decision).toContainText('El manual no indica qué hacer con 0.5 exacto')

  await decision.getByRole('button', { name: 'Sube' }).click()
  await expect(decision).toContainText('Decidiste: Sube')
  await expect(decision).toBeFocused()
  expect(await leerTotales(page)).toContain('364 → 57 Alteración severa')

  await decision.getByRole('button', { name: 'Cambiar la decisión' }).click()
  await decision.getByRole('button', { name: 'Baja' }).click()
  await page.reload()
  await expect(decision).toContainText('Decidiste: Baja')
  expect(await leerTotales(page)).toContain('17 → 83 Alteración leve-moderada')
})

test('una errata enseña lo impreso, lo propuesto y el motivo, y no se corrige sola', async ({
  page,
}) => {
  await crear(page, { persona: 'P-004', edad: 13 })
  await casilla(page, 'juego_puntuacion_total').fill('29')
  const decision = page.getByRole('group', { name: /Falta tu decisión: Juego de cartas/ })
  await expect(decision).toContainText('29 y 30 no tienen código')
  await expect(decision).toContainText('código 4 (27-30)')
  await expect(decision).toContainText('Hueco entre 27-28 y >31')
  await expect(page.locator('.recuadro')).toHaveCount(0)
  await decision.getByRole('button', { name: /Código 4/ }).click()
  await expect(page.locator('output.recuadro')).toHaveText(['4'])
})

test('una errata sin propuesta lo dice y no sugiere ninguna', async ({ page }) => {
  await crear(page, { persona: 'P-005', edad: 25, escolaridad: 12 })
  await casilla(page, 'resta40_tiempo').fill('75')
  const decision = page.getByRole('group', { name: /Falta tu decisión: Resta consecutiva/ })
  await expect(decision).toContainText('Sin corrección propuesta')
  await expect(decision.getByText('propuesto', { exact: true })).toHaveCount(0)
  await decision.getByRole('button', { name: 'Dejarla sin código' }).click()
  await expect(decision).toHaveCount(0)
  await expect(page.getByRole('group', { name: /Decidiste: Resta/ })).toContainText(
    'Dejarla sin código',
  )
})

test('«no aplicada» no es cero: el área queda incompleta', async ({ page }) => {
  await crear(page, { persona: 'P-006', edad: 55, escolaridad: 17 })
  await rellenar(page, CASO.naturales)
  const fluidez = page.getByRole('region', { name: /Fluidez verbal/ })
  const boton = fluidez.getByRole('button', { name: 'No se aplicó' })
  await boton.click()
  await expect(boton).toHaveAttribute('aria-pressed', 'true')
  await expect(casilla(page, 'fluidez_aciertos')).toHaveValue('999')

  await page.getByRole('link', { name: 'Ver resultados' }).click()
  await expect(page.getByText('Incompleta: 2 puntuaciones no aplicadas')).toBeVisible()
  await expect(page.getByText('Incompleta: falta el área dorsolateral')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Orbitomedial, normalizada' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Total de la batería, normalizada' })).toHaveCount(0)

  await page.goBack()
  await boton.click()
  await expect(casilla(page, 'fluidez_aciertos')).toHaveValue('')
})

test('sin baremo se registra y se explica por qué no se normaliza', async ({ page }) => {
  await crear(page, { persona: 'P-007', edad: 40, escolaridad: 2 })
  await expect(page.getByText('no se usa el grupo más cercano')).toBeVisible()
  await expect(page.locator('input[data-variable]')).toHaveCount(45)
  await casilla(page, 'laberintos_tiempo').fill('2:05')
  await guardado(page)
  await page.getByRole('link', { name: 'Ver resultados' }).click()
  await expect(page.getByText('los baremos van de 4 a 24 años de escolaridad')).toBeVisible()
  await expect(page.getByRole('row', { name: /Laberintos/ })).toContainText('125')
  await expect(page.getByRole('button', { name: /normalizada/ })).toHaveCount(0)
})

test('a los 7 años solo se piden nueve subpruebas', async ({ page }) => {
  await crear(page, { persona: 'P-008', edad: 7 })
  const indice = page.getByRole('navigation', { name: 'Subpruebas' })
  await expect(indice.getByRole('button')).toHaveCount(9)
  await expect(page.locator('input[data-variable]')).toHaveCount(23)
  await expect(page.getByText('No se piden en este grupo:')).toContainText(
    'Ordenamiento alfabético de palabras',
  )
})

test('avisa de lo que no puede ser y de lo que no se entiende', async ({ page }) => {
  await crear(page, { persona: 'P-009', edad: 55, escolaridad: 17 })
  const aciertos = casilla(page, 'stroopA_aciertos')
  await aciertos.fill('85')
  await aciertos.blur()
  await expect(aciertos).toHaveAttribute('aria-invalid', 'true')
  await expect(aciertos).toHaveAccessibleDescription(/84/)

  const tiempo = casilla(page, 'stroopA_tiempo')
  await tiempo.fill('1:75')
  await tiempo.blur()
  await expect(tiempo).toHaveAccessibleDescription(/Mientras tanto no cuenta/)
  await tiempo.fill('1:40')
  await expect(page.getByText('100 s')).toBeVisible()
})

test('el formulario rechaza un nombre y una fecha futura', async ({ page }) => {
  await page.goto('/#/evaluaciones/nueva')
  await page.getByLabel('Código de la persona').fill('María')
  await page.getByLabel('Fecha de evaluación').fill('2099-01-01')
  await page.getByLabel('Edad').fill('30')
  await page.getByRole('button', { name: 'Crear y registrar' }).click()
  await expect(page.getByLabel('Código de la persona')).toBeFocused()
  await expect(page.getByLabel('Código de la persona')).toHaveAccessibleDescription(
    /sin él parece un nombre/,
  )
  await expect(page.getByLabel('Fecha de evaluación')).toHaveAccessibleDescription(
    /posterior a hoy/,
  )
  await page.goto('/#/evaluaciones')
  await expect(page.getByText('Todavía no hay evaluaciones')).toBeVisible()
})

test('la edad sale del nacimiento, a la fecha de evaluación', async ({ page }) => {
  await page.goto('/#/evaluaciones/nueva')
  await page.getByLabel('Fecha de evaluación').fill('2026-05-19')
  await page.getByLabel('Fecha de nacimiento').fill('2010-05-20')
  await expect(page.getByLabel('Edad')).toHaveValue('15')
  await expect(page.getByRole('status')).toContainText('14 a 15 años')
  await page.getByLabel('Fecha de evaluación').fill('2026-05-20')
  await expect(page.getByLabel('Edad')).toHaveValue('16')
  await expect(page.getByRole('status')).toContainText('Falta la escolaridad')
})

test('cambiar los datos cambia el grupo sin borrar lo registrado', async ({ page }) => {
  await crear(page, { persona: 'P-010', edad: 55, escolaridad: 17 })
  await rellenar(page, CASO.naturales)
  await page.getByRole('link', { name: 'Cambiar datos' }).click()
  await page.getByLabel('Edad').fill('56')
  await page.getByRole('button', { name: 'Guardar los datos' }).click()
  await expect(page.getByText('56 a 65 años, escolaridad 10 a 24')).toBeVisible()
  await expect(casilla(page, 'fluidez_aciertos')).toHaveValue('10')
})

test('borrar pide confirmación y avisa de que no se recupera', async ({ page }) => {
  await crear(page, { persona: 'P-006', edad: 30, escolaridad: 12 })
  await guardado(page)
  await page.goto('/#/evaluaciones')
  const borrar = page.getByRole('button', { name: 'Borrar P-006' })
  await borrar.click()
  const dialogo = page.getByRole('dialog', { name: 'Borrar la evaluación de P-006' })
  await expect(dialogo).toContainText('No se puede deshacer')
  await dialogo.getByRole('button', { name: 'Cancelar' }).click()
  await expect(dialogo).toBeHidden()
  await expect(borrar).toBeFocused()

  await borrar.click()
  await dialogo.getByRole('button', { name: 'Borrar' }).click()
  await expect(page.getByText('Todavía no hay evaluaciones')).toBeVisible()
  await page.reload()
  await expect(page.getByText('Todavía no hay evaluaciones')).toBeVisible()
})
