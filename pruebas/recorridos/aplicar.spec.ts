import type { Page } from '@playwright/test'
import { casilla, expect, guardado, test } from './ayudas'

async function crearParaAplicar(page: Page, persona: string, edad: number, escolaridad?: number) {
  await page.goto('/#/aplicar')
  await page.getByRole('link', { name: 'Nueva evaluación' }).click()
  await page.getByLabel('Código de la persona').fill(persona)
  await page.getByLabel('Edad', { exact: true }).fill(`${edad}`)
  if (escolaridad !== undefined) await page.getByLabel('Escolaridad').fill(`${escolaridad}`)
  await page.getByRole('button', { name: 'Crear y aplicar' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(persona)
}

const abrir = async (page: Page, nombre: string) => {
  await page.getByRole('link', { name: new RegExp(`^(Aplicar|Abrir)\\s+${nombre}$`) }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(nombre)
}

const reloj = (page: Page) => page.getByRole('timer')
const pulsar = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true }).click()

test('el cronómetro avisa del límite, anota el tiempo y sobrevive a una recarga', async ({
  page,
}) => {
  await page.clock.install()
  await crearParaAplicar(page, 'P-801', 34, 12)
  await abrir(page, 'Laberintos')
  await expect(page.getByText('Límite: 4:00.')).toBeVisible()

  await pulsar(page, 'Empezar')
  await page.clock.fastForward('00:31')
  await expect(reloj(page)).toHaveText('0:31')
  // Con uno en marcha no se puede pasar a otro.
  await expect(page.getByRole('button', { name: 'Laberinto 1' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Laberinto 2', disabled: false })).toHaveCount(0)
  await pulsar(page, 'Detener')
  await expect(page.getByText('Anotado en la hoja: 31 s.')).toBeVisible()
  await expect(page.getByLabel('Tiempo, laberinto 1')).toHaveValue('31')

  await page.getByRole('button', { name: 'Laberinto 2' }).click()
  await pulsar(page, 'Empezar')
  await page.clock.fastForward('01:00')
  await guardado(page)
  await page.reload()
  await expect(reloj(page)).toHaveText('1:00')
  await page.clock.fastForward('03:00')
  await expect(page.getByRole('alert')).toContainText('Se cumplió el tiempo límite')
  // Avisa, pero no se detiene solo: eso lo decide quien aplica.
  await page.clock.fastForward('00:05')
  await expect(reloj(page)).toHaveText('4:05')
  await pulsar(page, 'Detener')
  await expect(page.getByLabel('Tiempo, laberinto 2')).toHaveValue(/^(245|4:05)$/)
})

test('la pausa detiene el cronómetro, y al volver sigue todo donde estaba', async ({ page }) => {
  await page.clock.install()
  await crearParaAplicar(page, 'P-802', 40, 12)
  await abrir(page, 'Suma consecutiva')
  await pulsar(page, 'Empezar')
  await page.clock.fastForward('00:20')
  await pulsar(page, 'Pausar')
  await expect(page.getByText('En pausa')).toBeVisible()
  await page.clock.fastForward('10:00')
  await expect(reloj(page)).toHaveText('0:20')

  await page.getByLabel('Qué hizo y cómo, en esta subprueba').fill('Cuenta con los dedos')
  await casilla(page, 'suma_aciertos').fill('18')
  await guardado(page)
  await page.reload()
  await pulsar(page, 'Reanudar')
  await pulsar(page, 'Seguir contando')
  await page.clock.fastForward('00:25')
  await pulsar(page, 'Detener')
  await expect(page.getByLabel('Qué hizo y cómo, en esta subprueba')).toHaveValue(
    'Cuenta con los dedos',
  )
  await expect(casilla(page, 'suma_aciertos')).toHaveValue('18')
  await expect(casilla(page, 'suma_tiempo')).toHaveValue(/^4[56]$/)

  // Un tiempo escrito a mano no se pisa: se ofrece cambiarlo.
  await casilla(page, 'suma_tiempo').fill('90')
  await pulsar(page, 'Seguir contando')
  await page.clock.fastForward('00:10')
  await pulsar(page, 'Detener')
  await expect(casilla(page, 'suma_tiempo')).toHaveValue('90')
  await page.getByRole('button', { name: /^Cambiar 90 s por 5\d s$/ }).click()
  await expect(casilla(page, 'suma_tiempo')).toHaveValue(/^5\d$/)

  await page.getByRole('button', { name: /^Terminada\. Seguir con/ }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Clasificación de cartas')
  await page.getByRole('link', { name: 'Todas las subpruebas' }).click()
  await expect(page.getByRole('heading', { name: '1 de 15 subpruebas terminadas' })).toBeVisible()
  await expect(page.getByText('Terminada, con observaciones')).toBeVisible()
})

test('con 7 años salen sus nueve subpruebas y sus cinco minutos', async ({ page }) => {
  await crearParaAplicar(page, 'P-803', 7)
  await expect(page.getByRole('heading', { name: '0 de 9 subpruebas terminadas' })).toBeVisible()
  await expect(page.getByText('Cuestionario de daño frontal (MP100-3)')).toBeVisible()
  await abrir(page, 'Laberintos')
  await expect(page.getByText('Límite: 5:00.')).toBeVisible()
  await page.goto(page.url().replace(/laberintos$/, 'hanoi'))
  await expect(page.getByText('En su grupo: solo con 3 discos.')).toBeVisible()
  await expect(reloj(page)).toHaveCount(1)
  await page.goto(page.url().replace(/hanoi$/, 'suma'))
  await expect(page.getByText('No se aplica en su grupo normativo')).toBeVisible()
})

test('la práctica se distingue y se guarda aparte de las evaluaciones', async ({ page }) => {
  await page.goto('/#/aplicar')
  await page.getByRole('radio', { name: /^6 a 7 años/ }).check()
  await page.getByRole('button', { name: 'Ensayar con una persona ficticia' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/\(persona ficticia\)$/)
  const aviso = page.getByRole('note').filter({ hasText: 'Modo práctica: ejemplo simulado.' })
  await expect(aviso).toBeVisible()
  for (const enlace of ['Registro completo', 'Resultados']) {
    await page.getByRole('main').getByRole('link', { name: enlace, exact: true }).click()
    await expect(aviso).toBeVisible()
    await page.goBack()
  }
  await guardado(page)
  await page.reload()
  await expect(aviso).toBeVisible()

  await page.goto('/#/evaluaciones')
  await expect(page.getByText('Todavía no hay evaluaciones en este navegador.')).toBeVisible()
  await page.goto('/#/aplicar')
  await page.getByRole('button', { name: /^Borrar/ }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Borrar', exact: true }).click()
  await expect(page.getByRole('button', { name: /^Borrar/ })).toHaveCount(0)
})
