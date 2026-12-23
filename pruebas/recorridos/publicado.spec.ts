import { RUTAS } from '../../scripts/comprobar-acceso.mjs'
import { expect, test } from './ayudas'

test('los baremos viajan solo en el archivo cuyo acceso se comprueba', async ({
  page,
  request,
}) => {
  const [portada, baremos] = RUTAS
  const pedidos: string[] = []
  page.on('request', (pedido) => pedidos.push(new URL(pedido.url()).pathname))
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Inicio' })).toBeVisible()
  expect(portada).toBe('/')
  expect(pedidos).toContain(baremos)

  // Una frase de los datos que no aparece en ninguna pantalla sirve de marca.
  const marca = 'Personal y de estudio. No publicar.'
  const guiones = [...new Set(pedidos)].filter((ruta) => ruta.endsWith('.js'))
  for (const ruta of guiones) {
    const texto = await (await request.get(ruta)).text()
    expect(texto.includes(marca), ruta).toBe(ruta === baremos)
  }
})

/** La ficha que muestra cada lámina, y de qué tipo es su imagen. */
const LAMINAS = {
  '/laminas/lamina-1.png': ['/aprender/senalamiento/mesa', 'image/png'],
  '/laminas/lamina-2.svg': ['/aprender/cartas/mesa', 'image/svg+xml'],
  '/laminas/lamina-3.png': ['/aprender/semanticas/mesa', 'image/png'],
} as const

test('las láminas se piden en las direcciones cuyo acceso se comprueba', async ({ page }) => {
  expect(Object.keys(LAMINAS)).toEqual(RUTAS.filter((ruta) => ruta.startsWith('/laminas/')))
  for (const [lamina, [ficha, tipo]] of Object.entries(LAMINAS)) {
    const pedido = page.waitForResponse((respuesta) => new URL(respuesta.url()).pathname === lamina)
    await page.goto(`/#${ficha}`)
    const respuesta = await pedido
    expect(respuesta.status(), lamina).toBe(200)
    expect(respuesta.headers()['content-type'], lamina).toContain(tipo)
  }
})

test('responde con las cabeceras que lo mantienen privado', async ({ request }) => {
  const cabeceras = (await request.get('/')).headers()
  expect(cabeceras['x-robots-tag']).toContain('noindex')
  expect(cabeceras['content-security-policy']).toContain("default-src 'none'")
})
