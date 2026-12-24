import type { Page } from '@playwright/test'
import { casilla, CASO, crear, expect, guardado, leerTotales, rellenar, test } from './ayudas'

/** Pasa una subprueba al modo detallado y devuelve su sección. */
async function abrirHoja(page: Page, nombre: RegExp) {
  const seccion = page.getByRole('region', { name: nombre })
  await seccion.getByRole('button', { name: 'Detallado' }).click()
  await expect(seccion.getByRole('group', { name: /^Hoja detallada/ })).toBeVisible()
  await expect(seccion.getByText('Cargando la hoja')).toHaveCount(0)
  return seccion
}

test('la hoja calcula, se corrige a mano y queda constancia', async ({ page }) => {
  await crear(page, { persona: 'P-061', edad: 55, escolaridad: 17 })
  await rellenar(page, CASO.naturales)
  await casilla(page, 'resta100_aciertos').fill('')
  const resta = await abrirHoja(page, /Resta consecutiva/)

  // El ejemplo de la especificación: 12 aciertos y 2 errores.
  const casillas = resta.getByRole('textbox', { name: /^Casilla del/ })
  await expect(casillas).toHaveCount(27)
  await casillas.nth(13).focus()
  for (const dicha of [93, 86, 79, 72, 65, 58, 51, 45, 37, 30, 23, 16, 9, 2]) {
    await page.keyboard.type(`${dicha}`)
    await page.keyboard.press('Enter')
  }
  await expect(casilla(page, 'resta100_aciertos')).toHaveValue('12')
  await expect(resta).toContainText(/Errores\s*2/)
  // El tiempo que ya estaba escrito pasa a la hoja: no es una corrección.
  await expect(casilla(page, 'resta100_tiempo')).toHaveValue('37')

  await casilla(page, 'resta100_aciertos').fill('13')
  await expect(resta).toContainText('La hoja da 12. Cuenta lo que escribiste.')
  await guardado(page)
  await page.reload()
  await expect(resta).toContainText('La hoja da 12. Cuenta lo que escribiste.')

  await page.getByRole('link', { name: 'Ver resultados' }).click()
  const constancia = page.getByRole('region', { name: 'Registro detallado' })
  await expect(constancia).toContainText('Tiene hoja detallada: resta consecutiva.')
  // De la serie A solo hay lo escrito en modo rápido: su hoja está en blanco.
  await expect(constancia.getByRole('row')).toHaveText([
    /^Puntuación/,
    /A: 40 − 3\. Aciertossin dato11$/,
    /B: 100 − 7\. Aciertos1213$/,
  ])
  expect(await leerTotales(page)).toContain('365 → 58 Alteración severa')
  await page.getByRole('button', { name: 'Resta consecutiva "B". 100-7. Aciertos, natural' }).click()
  await expect(
    page.getByRole('complementary', { name: '¿De dónde sale este número?' }),
  ).toContainText('Corregida a mano: su hoja detallada da 12')

  await page.goBack()
  await resta.getByRole('button', { name: 'Usar 12' }).click()
  await expect(casilla(page, 'resta100_aciertos')).toHaveValue('12')
  await expect(casilla(page, 'resta100_aciertos')).toBeFocused()
  await expect(resta.getByText('La hoja da')).toHaveCount(0)

  await resta.getByRole('button', { name: 'Borrar esta hoja' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Borrar la hoja' }).click()
  await expect(casilla(page, 'resta100_aciertos')).toHaveValue('')
  await expect(casilla(page, 'resta40_aciertos')).toHaveValue(`${CASO.naturales.resta40_aciertos}`)
  await expect(resta.getByRole('button', { name: 'Detallado' })).toBeFocused()
})

test('cartas: avisa del cambio de criterio y pide elegir la clase dudosa', async ({ page }) => {
  await crear(page, { persona: 'P-062', edad: 30, escolaridad: 12 })
  const cartas = await abrirHoja(page, /Clasificación de cartas/)
  await cartas.getByRole('button', { name: 'Anotar', exact: true }).focus()
  const anotar = async (letras: string) => {
    for (const letra of letras) await page.keyboard.press(letra)
    await page.keyboard.press('Enter')
  }
  for (let i = 0; i < 10; i += 1) await anotar('c')
  await expect(cartas.getByText('cambia el criterio. Ahora es forma')).toBeVisible()

  // Dos veces falla con número tras tres aciertos: la segunda es de mantenimiento y diferida.
  for (const letra of ['f', 'f', 'f', 'n', 'f', 'f', 'f', 'n']) await anotar(letra)
  await expect(casilla(page, 'cartas_aciertos')).toHaveValue('16')
  await expect(casilla(page, 'cartas_mantenimiento')).toHaveValue('')
  await expect(cartas).toContainText('Por completar.')
  const dudosa = cartas.getByRole('group', { name: 'Clase de error de la carta 18' })
  await expect(dudosa).toContainText('caben varias clases')
  await dudosa.getByRole('button', { name: 'Perseveración diferida' }).click()
  await expect(dudosa).toHaveCount(0)
  await expect(casilla(page, 'cartas_mantenimiento')).toHaveValue('1')
  await expect(casilla(page, 'cartas_perseveraciones_diferidas')).toHaveValue('1')
})

test('juego de cartas: el castigo sale de la secuencia y se puede corregir', async ({ page }) => {
  await crear(page, { persona: 'P-063', edad: 30, escolaridad: 12 })
  const juego = await abrirHoja(page, /Juego de cartas/)
  const cinco = juego.getByRole('button', { name: '5', exact: true })
  await cinco.click()
  await expect(casilla(page, 'juego_puntuacion_total')).toHaveValue('5')
  await cinco.click()
  await expect(casilla(page, 'juego_puntuacion_total')).toHaveValue('-2')
  await expect(casilla(page, 'juego_riesgo_pct')).toHaveValue('100')
  await juego.getByRole('button', { name: /hubo castigo en la casilla 2/ }).click()
  await expect(juego.getByText('Lo corregiste a mano')).toBeVisible()
  await expect(casilla(page, 'juego_puntuacion_total')).toHaveValue('10')
})

test('fluidez: vaciar una línea no cambia de palabra a la que se pulsa después', async ({
  page,
}) => {
  await crear(page, { persona: 'P-066', edad: 30, escolaridad: 12 })
  const verbos = await abrirHoja(page, /Fluidez verbal/)
  const linea = (numero: number) =>
    verbos.getByRole('textbox', { name: `Palabra ${numero}`, exact: true })
  await linea(1).focus()
  for (const palabra of ['correr', 'saltar', 'mesa', 'comer']) {
    await page.keyboard.type(palabra)
    await page.keyboard.press('Enter')
  }
  await linea(2).fill('')
  const mesa = verbos.getByRole('group', { name: /^mesa/ })
  await mesa.getByRole('button', { name: 'intrusión', exact: true }).click()
  // Al salir de la lista desaparece la línea vacía y las demás conservan lo suyo.
  await casilla(page, 'fluidez_aciertos').focus()
  await expect(linea(2)).toHaveValue('mesa')
  await expect(mesa).toHaveAccessibleName('mesa: intrusión')
  await expect(casilla(page, 'fluidez_aciertos')).toHaveValue('2')
})

test('las quince hojas se abren, y cerradas solo se leen', async ({ page }) => {
  await page.goto('/#/evaluaciones/caso-del-manual')
  for (const boton of await page.getByRole('button', { name: 'Detallado' }).all()) {
    await boton.click()
  }
  const hojas = page.getByRole('group', { name: /^Hoja detallada/ })
  await expect(hojas).toHaveCount(15)
  await expect(page.getByText('Cargando la hoja')).toHaveCount(0)
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
  ).toBeLessThanOrEqual(0)

  await crear(page, { persona: 'P-064', edad: 55, escolaridad: 17 })
  await rellenar(page, CASO.naturales)
  const verbos = await abrirHoja(page, /Fluidez verbal/)
  await verbos.getByRole('textbox', { name: 'Palabra 1', exact: true }).fill('correr')
  await page.getByRole('button', { name: 'Cerrar la evaluación' }).click()
  await expect(page.getByText('Evaluación cerrada')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Detallado' })).toHaveCount(1)
  await expect(verbos.getByRole('textbox', { name: 'Palabra 1', exact: true })).toBeDisabled()
  await expect(verbos.getByRole('button', { name: /Usar|Quitar|Borrar/ })).toHaveCount(0)
})

test('una evaluación guardada antes de las hojas se abre igual', async ({ page }) => {
  // Un archivo del sitio que no carga la aplicación: la base se crea como la dejaba la versión 1.
  await page.goto('/icono.svg')
  await page.evaluate(async (naturales) => {
    const base = await new Promise<IDBDatabase>((resolver, rechazar) => {
      const abrir = indexedDB.open('banfe2-evaluaciones', 1)
      abrir.onupgradeneeded = () => {
        abrir.result.createObjectStore('evaluaciones', { keyPath: 'id' })
        abrir.result.createObjectStore('copias')
      }
      abrir.onsuccess = () => resolver(abrir.result)
      abrir.onerror = () => rechazar(abrir.error)
    })
    const momento = '2026-12-01T12:00:00.000Z'
    const escritura = base.transaction('evaluaciones', 'readwrite')
    escritura.objectStore('evaluaciones').put({
      id: 'anterior', persona: 'P-065', fecha: '2026-12-01', nacimiento: null, edad: 55,
      escolaridad: 17, naturales, elecciones: {}, creada: momento, modificada: momento,
      revision: 1, cierre: null,
    })
    await new Promise((resolver) => (escritura.oncomplete = resolver))
    base.close()
  }, CASO.naturales)

  await page.goto('/#/resultados/anterior')
  expect(await leerTotales(page)).toContain('364 → 57 Alteración severa')
  await expect(page.getByRole('region', { name: 'Registro detallado' })).toHaveCount(0)
  await page.goto('/#/evaluaciones/anterior')
  const juego = await abrirHoja(page, /Juego de cartas/)
  await juego.getByRole('button', { name: '1', exact: true }).click()
  await expect(juego).toContainText('La hoja da 1. Cuenta lo que escribiste.')
  await guardado(page)
  // El registro de copias de seguridad ya no existe: se quita al actualizar.
  const almacenes = await page.evaluate(async () => {
    const base = await new Promise<IDBDatabase>((resolver) => {
      const abrir = indexedDB.open('banfe2-evaluaciones')
      abrir.onsuccess = () => resolver(abrir.result)
    })
    const nombres = [...base.objectStoreNames]
    base.close()
    return nombres
  })
  expect(almacenes).toEqual(['evaluaciones'])
})
