import type { Page } from '@playwright/test'
import { expect } from './ayudas'

export const boton = (page: Page, nombre: string | RegExp) =>
  page.getByRole('button', { name: nombre, exact: true })

/** Lo que se aprende de un ejemplo viéndolo y resolviéndolo: con eso se puede hacer su reto. */
export interface Aprendido {
  /** «Lista 1, ensayo 2 | ¿Qué haces?» → la respuesta correcta. */
  respuestas: Readonly<Record<string, string>>
  /** Lo que anota el evaluador en cada paso de la demostración. */
  anotado: readonly string[]
}

/** Recorre la demostración entera y después la práctica guiada, probando hasta acertar. */
export async function aprender(page: Page, ruta: string): Promise<Aprendido> {
  await page.goto(`/#/practicar/${ruta}/demostracion`)
  await expect(page.locator('.carriles')).toBeVisible()
  const anotado = await page.evaluate(async () => {
    const siguiente = [...document.querySelectorAll('button')].find(
      (uno) => uno.textContent === 'Siguiente',
    )!
    const anota = () => document.querySelector('.carriles > div:nth-child(3) dd')!.textContent
    const leido = [anota()]
    while (!siguiente.disabled) {
      siguiente.click()
      await new Promise(requestAnimationFrame)
      leido.push(anota())
    }
    return leido
  })
  await expect(page.getByText('Terminaste la demostración.')).toBeVisible()

  await page.goto(`/#/practicar/${ruta}/guiada`)
  await expect(page.locator('.pregunta, .carriles').first()).toBeVisible()
  const respuestas = await page.evaluate(async (anotado) => {
    const uno = <T extends Element>(selector: string) => document.querySelector<T>(selector)
    const texto = (selector: string) => uno(selector)?.textContent ?? ''
    const seguir = () =>
      [...document.querySelectorAll('button')].find(({ textContent }) => textContent === 'Seguir')
    // Dos cuadros: el estado nuevo se dibuja en el siguiente.
    const cuadro = async () => {
      await new Promise(requestAnimationFrame)
      await new Promise(requestAnimationFrame)
    }
    const respuestas: Record<string, string> = {}

    async function contestar() {
      const clave = `${texto('.mesa header .secundario')} | ${texto('.pregunta h2')}`
      const cifra = uno<HTMLInputElement>('.pregunta .cifra input')
      if (!cifra) {
        for (const opcion of document.querySelectorAll<HTMLElement>('.respuestas-posibles button')) {
          opcion.click()
          await cuadro()
          if (seguir()) {
            respuestas[clave] = opcion.querySelector(':scope > :last-child')!.firstChild!.textContent!
            return
          }
        }
        throw new Error(`Ninguna respuesta vale en ${clave}`)
      }
      const paso = parseInt(texto('.mandos p.numero')) - 1
      const escritas = [...anotado[paso]!.matchAll(/−?\d+([.,]\d+)?/g)].map(([una]) => una)
      const pocas = Array.from({ length: 30 }, (_, i) => `${i}`)
      for (const numero of [...escritas, ...pocas]) {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(cifra, numero)
        cifra.dispatchEvent(new Event('input', { bubbles: true }))
        await cuadro()
        cifra.form!.requestSubmit()
        await cuadro()
        if (seguir()) return
      }
      throw new Error(`Ninguna cifra vale en ${clave}: ${anotado[paso]}`)
    }

    for (let vueltas = 0; !uno('.balance'); vueltas += 1) {
      if (vueltas > 300) throw new Error(`La guiada no avanza en ${texto('.mesa header')}`)
      if (uno('.pregunta')) await contestar()
      seguir()!.click()
      await cuadro()
    }
    return respuestas
  }, anotado)
  return { anotado, respuestas }
}

/** Contesta en el reto lo que se aprendió en la guiada. */
export async function decidir(page: Page, { respuestas }: Aprendido) {
  const donde = await page.locator('.mesa header .secundario').innerText()
  const pregunta = await page.locator('.instruccion h2').innerText()
  // En la guiada, la misma pregunta puede hacerse ya en el paso siguiente.
  const respuesta =
    respuestas[`${donde} | ${pregunta}`] ??
    Object.entries(respuestas).find(([clave]) => clave.endsWith(`| ${pregunta}`))?.[1]
  if (!respuesta) throw new Error(`Sin respuesta para ${donde} | ${pregunta}`)
  const opciones = page.locator('.respuestas-posibles button > :last-child')
  const cual = (await opciones.allInnerTexts()).findIndex((una) => una.trim() === respuesta.trim())
  await page.locator('.respuestas-posibles button').nth(cual).click()
}

/** Las casillas del pie de la hoja en la última pantalla de la demostración. */
export async function totalesDeLaDemostracion(page: Page, ruta: string) {
  await page.goto(`/#/practicar/${ruta}/demostracion`)
  await page.getByRole('slider').press('End')
  return page.locator('.pie-de-hoja').evaluateAll((pies) =>
    pies.map((pie) =>
      Object.fromEntries(
        [...pie.children].map((casilla) => [
          casilla.querySelector('dt')!.textContent,
          casilla.querySelector('dd')!.textContent,
        ]),
      ),
    ),
  )
}

/** Escribe los totales, uno detrás de otro, y pide la comparación. */
export async function calificar(page: Page, valores: readonly string[]) {
  const casillas = page.locator('.totales-del-reto input')
  await expect(casillas).toHaveCount(valores.length)
  for (const [i, valor] of valores.entries()) await casillas.nth(i).fill(valor)
  await boton(page, 'Comparar con el registro correcto').click()
}

export async function salePerfecto(page: Page) {
  const resultado = page.getByRole('heading', { name: 'Tu registro coincide con el correcto' })
  await expect(resultado).toBeVisible()
  await expect(page.locator('.consecuencias')).not.toContainText('distinta')
}

/**
 * Aplica un reto sin mirar: contesta lo primero, no anota nada y escribe un 1 en cada total. Sirve
 * para llegar al final de un simulacro. Necesita `page.clock.install()`.
 */
export async function aplicarSinMirar(page: Page) {
  const uno = (selector: string) => page.locator(selector).first()
  const empezar = '.cierre-de-nivel .boton-principal, .instruccion .boton-principal'
  const seguir = '.instrumentos .boton-principal'
  const parar = uno('button:text-is("Suspender la prueba"):enabled')
  await expect(uno(`${empezar}, .respuestas-posibles button`)).toBeVisible()
  while (!(await page.locator('.totales-del-reto').count())) {
    if (await page.locator('.respuestas-posibles').count()) {
      await uno('.respuestas-posibles button').click()
    } else if (await parar.count()) {
      await parar.click()
    } else if (await boton(page, 'No decir nada').count()) {
      await boton(page, 'No decir nada').click()
    } else if (await boton(page, 'Error').count()) {
      await boton(page, 'Error').click()
    } else {
      await uno(empezar).click()
      if (await page.locator(seguir).count()) {
        await page.clock.fastForward(900_000)
        await page.locator(seguir).click()
      }
    }
  }
  for (const casilla of await page.locator('.totales-del-reto input.entrada').all()) {
    await casilla.fill('1')
  }
  await boton(page, 'Comparar con el registro correcto').click()
  await expect(page.locator('.fin-del-reto')).toBeVisible()
}
