import type { Page } from '@playwright/test'
import { crear, expect, guardado, test } from './ayudas'

const boton = (page: Page, nombre: string | RegExp) =>
  page.getByRole('button', { name: nombre, exact: true })

const elegir = (page: Page, texto: string) =>
  page.locator('.respuestas-posibles button', { hasText: texto }).click()

test('de la primera lección a los tres niveles, sin perder el progreso', async ({ page }) => {
  const h1 = page.getByRole('heading', { level: 1 })
  const leida = page.getByRole('button', { name: /^Leída/ })
  await page.goto('/#/aprender')
  await expect(page.locator('.ruta-sugerida')).toContainText('Teoría · Capítulo 1')
  await page.getByRole('link', { name: 'Leer' }).click()
  // Los capítulos 1 y 2 van seguidos; después, la ruta pasa a las subpruebas.
  await expect(h1).toHaveText('Qué hacen los lóbulos frontales')
  for (let lecciones = 1; (await h1.innerText()) !== 'Aprender'; lecciones += 1) {
    expect(lecciones).toBeLessThanOrEqual(11)
    const boton = await leida.innerText()
    await leida.click()
    await expect(h1).toHaveText(boton.match(/Sigue: (.*)/)?.[1] ?? 'Aprender')
  }
  const capitulos = page.locator('.capitulos > li')
  await expect(capitulos.nth(0)).toContainText('8 de 8')
  await expect(capitulos.nth(1)).toContainText('3 de 3')
  await expect(capitulos.nth(2)).toContainText('0 de 5')

  await expect(page.locator('.ruta-sugerida')).toContainText('Laberintos · Teoría')
  await page.getByRole('link', { name: 'Leer' }).click()
  const titulos = [
    'Qué mide',
    'A quién y cuánto tiempo',
    'La mesa',
    'La consigna',
    'Qué se anota',
    'Cómo se califica',
    'Dónde es fácil fallar',
    'Ejemplo resuelto',
  ]
  for (const titulo of titulos) {
    await expect(h1).toHaveText(titulo)
    await leida.click()
  }
  await expect(h1).toHaveText('Laberintos')

  await page.goto('/#/aprender')
  await page.reload()
  const fila = page.getByRole('row', { name: /Laberintos/ })
  await expect(fila).toContainText('2 de 2')
  await expect(fila).toContainText('4 de 4')
  await expect(fila).toContainText('0 de 3')
  await expect(page.locator('.ruta-sugerida')).toContainText('Demostración')
})

test('el esquema de las tres áreas se recorre con el teclado', async ({ page }) => {
  await page.goto('/#/aprender')
  await page.getByRole('link', { name: 'Ver el esquema de las tres áreas' }).click()
  const [explica, tabla] = [page.locator('.que-evalua'), page.locator('.tabla-de-areas')]
  await expect(explica).toContainText('45 puntuaciones')
  await page.getByRole('radio', { name: 'Las tres' }).focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('radio', { name: 'Orbitomedial' })).toBeChecked()
  await expect(explica).toContainText('10 de las 45 puntuaciones, de 5 subpruebas.')
  await expect(tabla.locator('tbody tr:not([data-apagada])')).toHaveCount(5)
  await expect(page.locator('.cerebro .region[data-elegida]')).toHaveCount(3)
  await page.keyboard.press('ArrowRight')
  await expect(explica).toContainText('5 de las 45 puntuaciones, de 3 subpruebas.')
  await page.keyboard.press('ArrowRight')
  await expect(explica).toContainText('30 de las 45 puntuaciones, de 10 subpruebas.')
  await page.keyboard.press('ArrowRight')
  await expect(tabla.locator('tbody tr:not([data-apagada])')).toHaveText([
    /Laberintos.*Orbitomedial: atravesar.*Dorsolateral: sin salida/,
    /Clasificación de cartas.*Orbitomedial: errores de mantenimiento/,
    /Clasificaciones semánticas.*Prefrontal anterior: categorías abstractas/,
  ])
  await tabla.getByRole('link', { name: 'Clasificación de cartas' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Qué mide')
})

test('la demostración llena el protocolo, vuelve atrás y se reproduce sola', async ({ page }) => {
  await page.clock.install()
  await page.goto('/#/practicar/laberintos/mateo/demostracion')
  const carriles = page.locator('.carriles')
  const filaUno = page.locator('.hoja-laberintos tbody tr').first()
  await expect(carriles).toContainText('Lo que tiene que hacer es resolver los laberintos')
  await expect(filaUno).toHaveText('1')

  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowRight')
  await expect(carriles).toContainText('1 en Atraviesa')
  await expect(filaUno).toHaveText('11')
  await page.keyboard.press('ArrowLeft')
  await expect(filaUno).toHaveText('1')

  await boton(page, 'Reproducir').click()
  const paso = page.locator('.mandos p.numero')
  await expect(paso).toHaveText('2 de 25')
  await page.clock.runFor(60_000)
  await expect(paso).not.toHaveText('2 de 25')
  await boton(page, 'Pausar').click()
  const quieto = await paso.innerText()
  await page.clock.runFor(60_000)
  await expect(paso).toHaveText(quieto)

  await page.getByRole('slider').press('End')
  await expect(page.locator('.hoja-laberintos tr').last()).toHaveText(/42105$/)
  await expect(page.getByText('Terminaste la demostración.')).toBeVisible()
  await page.goto('/#/practicar/laberintos')
  await expect(page.getByRole('link', { name: /Demostración\s+con Mateo, hecha/ })).toBeVisible()
})

test('la práctica guiada corrige en el acto, se retoma y lo fallado se repite hasta acertar', async ({
  page,
}) => {
  await page.goto('/#/practicar/laberintos/camila/guiada')
  await elegir(page, 'con calma')
  await expect(page.locator('.corregido')).toContainText('Todavía no.')
  await expect(page.locator('.corregido')).toContainText('Manual, cap. 4')
  await elegir(page, 'lo más rápido posible')
  await expect(page.locator('.corregido')).toContainText('Correcto.')
  await boton(page, 'Seguir').click()
  await elegir(page, 'Al decir «Comience»')
  await boton(page, 'Seguir').click()

  // Se va a la ficha y vuelve: sigue en el paso 3.
  await page.goto('/#/aprender/laberintos/consigna')
  await page.goto('/#/practicar/laberintos')
  await expect(page.getByText('Sin terminar')).toBeVisible()
  await page.getByRole('link', { name: /Práctica guiada\s+con Camila/ }).click()
  await expect(page.locator('.mandos p.numero')).toHaveText('3 de 16')

  const respuestas = {
    'el inicio y la salida?': 'Ahora, continúe',
    '¿Qué haces?': 'El manual no lo indica',
    '¿Qué frase da el manual?': 'El manual no lo indica',
    'total de Atraviesa': '0',
    'total de Sin salida': '0',
    'tiempo promedio': '26.2',
    '¿Qué anotas en la hoja de resumen?': '26',
  }
  const pregunta = page.locator('.pregunta h2')
  while ((await page.locator('.balance').count()) === 0) {
    if ((await pregunta.count()) > 0 && (await boton(page, 'Seguir').count()) === 0) {
      const texto = await pregunta.innerText()
      const respuesta = Object.entries(respuestas).find(([clave]) => texto.includes(clave))![1]
      const cifra = page.getByLabel('Tu respuesta')
      if ((await cifra.count()) > 0) {
        await cifra.fill(respuesta)
        await cifra.press('Enter')
      } else await elegir(page, respuesta)
      await expect(page.locator('.corregido')).toContainText('Correcto.')
    }
    await boton(page, 'Seguir').click()
  }
  await expect(page.locator('.balance')).toContainText('1 fallo a la primera')

  await page.goto('/#/practicar')
  const pendiente = page.locator('.por-repetir li')
  await expect(pendiente).toHaveCount(1)
  await expect(pendiente).toContainText('Consigna literal')
  await pendiente.getByRole('link', { name: 'Repetir' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Consigna literal')
  // De quién es cada momento: el límite de tiempo depende de la edad.
  await expect(page.locator('.mesa header')).toContainText('Camila, 22 años')
  while ((await page.locator('.balance').count()) === 0) {
    const levanta = (await pregunta.innerText()) === '¿Qué haces?'
    await elegir(page, levanta ? 'El manual no lo indica' : 'lo más rápido posible')
    await boton(page, 'Seguir').click()
  }
  await page.goto('/#/practicar/repaso')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nada por repetir')
})

/** Lee en la última pantalla de la demostración la hoja ya llena. */
async function hojaDeLaDemostracion(page: Page, caso: string) {
  await page.goto(`/#/practicar/laberintos/${caso}/demostracion`)
  await page.getByRole('slider').press('End')
  const filas = page.locator('.hoja-laberintos tbody tr')
  return Promise.all(
    (await filas.all()).slice(0, 5).map(async (fila) => {
      const [toca, atraviesa, sinSalida, tiempo] = await fila.locator('td').allInnerTexts()
      return { toca, atraviesa, sinSalida, tiempo: Number(tiempo) }
    }),
  )
}

test('un reto de laberintos hecho como en la demostración sale perfecto', async ({ page }) => {
  await page.clock.install()
  const hoja = await hojaDeLaDemostracion(page, 'mateo')
  expect(hoja.map(({ tiempo }) => tiempo)).toEqual([38, 47, 72, 271, 96])

  await page.goto('/#/practicar/laberintos/mateo/reto')
  await page.getByLabel('Velocidad de la persona').selectOption('4')
  for (const { toca, atraviesa, sinSalida, tiempo } of hoja) {
    await boton(page, '«Comience»').click()
    await boton(page, 'Poner en marcha').click()
    await page.clock.fastForward((tiempo / 4) * 1000)
    await boton(page, 'Detener').click()
    const cuentas = { Toca: toca, Atraviesa: atraviesa, 'Sin salida': sinSalida }
    for (const [columna, veces] of Object.entries(cuentas)) {
      const sumar = page.getByRole('button', { name: new RegExp(`^${columna}.*sumar uno`) })
      for (let i = 0; i < Number(veces); i += 1) await sumar.click()
    }
    await page.getByLabel('Tiempo, en segundos').fill(`${tiempo}`)
    await page.getByRole('button', { name: /^(Pasar al siguiente|Calificar)$/ }).click()
  }
  await page.getByLabel('Total de Atraviesa').fill('4')
  await page.getByLabel('Total de Sin salida').fill('2')
  await page.getByLabel('Tiempo promedio, con sus decimales').fill('104,8')
  await page.getByLabel('Tiempo que pasa a la hoja de resumen').fill('105')
  await boton(page, 'Comparar con el registro correcto').click()

  const resultado = page.getByRole('heading', { name: 'Tu registro coincide con el correcto' })
  await expect(resultado).toBeVisible()
  await expect(page.locator('.consecuencias')).not.toContainText('distinta')
  // El resultado va en la dirección: recargar no lo pierde.
  await page.reload()
  await expect(resultado).toBeVisible()
})

/** Lo que anota el evaluador en cada carta, avanzando paso a paso por la demostración. */
async function anotacionesDeLaDemostracion(page: Page, caso: string): Promise<string[]> {
  await page.goto(`/#/practicar/cartas/${caso}/demostracion`)
  await expect(page.locator('.carriles')).toBeVisible()
  return page.evaluate(async () => {
    const texto = (selector: string) => document.querySelector(selector)?.textContent ?? ''
    const siguiente = [...document.querySelectorAll('button')].find(
      (uno) => uno.textContent === 'Siguiente',
    )!
    const leidas: string[] = []
    while (!siguiente.disabled) {
      siguiente.click()
      await new Promise(requestAnimationFrame)
      if (/^Carta \d+$/.test(texto('.mesa header .secundario'))) {
        leidas.push(texto('.carriles > div:nth-child(3) dd'))
      }
    }
    return leidas
  })
}

/** «Círculo en la C. X en la F y N. Perseveración.» */
function leerAnotacion(texto: string) {
  const letras = (patron: RegExp) => patron.exec(texto)?.[1]?.match(/\b[CFNO]\b/g) ?? []
  return {
    circulo: letras(/Círculo en la ([^.]+)\./),
    diagonal: letras(/Diagonal en la ([^.]+)\./),
    subrayado: letras(/Subraya la ([^.]+)\./),
    equis: letras(/X en la ([^.]+)\./),
    clase: /(Error de mantenimiento|Error|Perseveración diferida|Perseveración)\.$/.exec(texto)?.[1],
  }
}

test('un reto de cartas hecho como en la demostración sale perfecto, y un descuido se señala', async ({
  page,
}) => {
  test.slow()
  const anotaciones = (await anotacionesDeLaDemostracion(page, 'diego')).map(leerAnotacion)
  expect(anotaciones).toHaveLength(64)

  await page.goto('/#/practicar/cartas/diego/reto')
  await boton(page, '«Comience»').click()
  const signos = { circulo: 'Círculo', diagonal: 'Diagonal', subrayado: 'Subrayado', equis: 'X' }
  for (const [i, anotacion] of anotaciones.entries()) {
    for (const [signo, nombre] of Object.entries(signos)) {
      for (const letra of anotacion[signo as keyof typeof signos]) {
        // En la carta 2 se olvida el subrayado.
        if (i !== 1 || signo !== 'subrayado') await boton(page, `${nombre} en ${letra}`).click()
      }
    }
    await boton(page, anotacion.clase ? 'Decir «incorrecto»' : 'No decir nada').click()
  }
  const clases = anotaciones.flatMap(({ clase }) => clase ?? [])
  expect(clases).toHaveLength(19)
  for (const clase of clases) await boton(page, clase).click()

  const pie = {
    Aciertos: 45,
    Errores: 8,
    Perseveraciones: 5,
    'Perseveraciones diferidas': 4,
    'Errores de mantenimiento': 2,
    'Tiempo, en segundos': 408,
  }
  for (const [rotulo, valor] of Object.entries(pie)) {
    await page.getByLabel(rotulo, { exact: true }).fill(`${valor}`)
  }
  await boton(page, 'Comparar con el registro correcto').click()
  await expect(page.getByRole('heading', { name: '1 diferencia con el registro' })).toBeVisible()
  await expect(page.locator('.diferencias')).toContainText('Todas las coincidencias')
  await expect(page.locator('.diferencias')).toContainText('Carta 2')
  await expect(page.locator('.consecuencias')).not.toContainText('distinta')
})

test('preparar la mesa: corrige cada objeto y guarda el fallo para repetirlo', async ({ page }) => {
  await page.goto('/#/practicar/laberintos/mesa')
  const comprobar = boton(page, 'Comprobar')
  await expect(comprobar).toBeDisabled()
  for (const objeto of ['Laberintos del 1 al 5', 'Lápiz', 'Goma de borrar', 'Cronómetro']) {
    await page.getByLabel(objeto, { exact: true }).check()
  }
  await page.getByLabel('El manual no lo indica').check()
  await comprobar.click()
  await expect(page.getByText('Revisa lo marcado con una X.')).toBeVisible()
  await expect(page.locator('.preparar-mesa .rotulo-errata')).toHaveText(['No va.', 'Sí va.'])

  await page.goto('/#/practicar')
  await page.locator('.por-repetir').getByRole('link', { name: 'Repetir' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Preparar la mesa')
})

test('lo estudiado va aparte: borrarlo no toca las evaluaciones', async ({ page }) => {
  await crear(page, { persona: 'P-001', edad: 7 })
  await guardado(page)
  await page.goto('/#/aprender/laberintos/mesa')
  await page.getByRole('button', { name: /^Leída/ }).click()
  await page.goto('/#/aprender')
  await page.reload()
  const leida = page.locator('.tabla-progreso tr', { hasText: 'Laberintos' }).getByText('1 de')
  await expect(leida.first()).toBeVisible()

  await page.goto('/#/practicar')
  await boton(page, 'Borrar mi progreso').click()
  await page.getByRole('dialog').getByRole('button', { name: 'Borrar mi progreso' }).click()
  await expect(page.getByRole('heading', { name: 'Empezar de cero' })).toBeHidden()
  await page.goto('/#/aprender')
  await page.reload()
  await expect(page.locator('.tabla-progreso')).toBeVisible()
  await expect(leida).toHaveCount(0)
  await page.goto('/#/evaluaciones')
  await expect(page.getByRole('link', { name: 'P-001', exact: true })).toBeVisible()
})
