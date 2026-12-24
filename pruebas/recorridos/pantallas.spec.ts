import { CASO, crear, expect, guardado, rellenar, test } from './ayudas'

const PANTALLAS = [
  ['/', 'Inicio'],
  ['/aplicar', 'Aplicar'],
  ['/aplicar/nueva', 'Nueva evaluación'],
  ['/aplicar/no-esta', 'No encuentro esa evaluación'],
  ['/evaluaciones', 'Evaluaciones'],
  ['/evaluaciones/nueva', 'Nueva evaluación'],
  ['/evaluaciones/caso-del-manual', 'Caso del manual'],
  ['/resultados', 'Resultados'],
  ['/resultados/caso-del-manual', 'Caso del manual'],
  ['/ajustes', 'Ajustes'],
  ['/aprender', 'Aprender'],
  ['/aprender/huecos', 'Lo que el manual no indica'],
  ['/aprender/teoria/lobulos-frontales', 'Qué hacen los lóbulos frontales'],
  ['/aprender/teoria/funciones-ejecutivas', 'No hay una sola función ejecutiva'],
  ['/aprender/teoria/metacognicion', 'Un escalón por encima: la metacognición'],
  ['/aprender/teoria/regiones', 'Las regiones de la corteza prefrontal'],
  ['/aprender/teoria/hemisferios', 'Izquierda y derecha no hacen lo mismo'],
  ['/aprender/teoria/neurodesarrollo', 'La última en madurar'],
  ['/aprender/teoria/dano-temprano', 'Un daño temprano puede tardar en verse'],
  ['/aprender/teoria/area-principal', 'Una puntuación baja no señala un lugar'],
  ['/aprender/teoria/tres-areas', 'Las tres áreas y sus quince subpruebas'],
  ['/aprender/teoria/mapa', 'De lo básico a lo complejo'],
  ['/aprender/teoria/sistema-funcional', 'Por qué se anota cómo falla'],
  ['/aprender/teoria/muestra', 'Con quién se compara a la persona'],
  ['/aprender/teoria/grupos', 'Once grupos, y a quién dejan fuera'],
  ['/aprender/teoria/confiabilidad', 'Que dos personas califiquen parecido'],
  ['/aprender/teoria/validez', 'Qué significa acertar un 90 %'],
  ['/aprender/teoria/otros-procesos', 'Lo que esta batería no mira'],
  ['/aprender/teoria/materiales', 'Qué tener listo antes de empezar'],
  ['/aprender/teoria/a-quien', 'No todo se aplica a todas las edades'],
  ['/aprender/teoria/tiempo', 'Cuánto dura la aplicación'],
  ['/aprender/teoria/camino', 'De lo que anotas al nivel, en cinco pasos'],
  ['/aprender/teoria/redondeo', 'Qué hacer con los decimales'],
  ['/aprender/teoria/escala', 'La puntuación normalizada mide una distancia'],
  ['/aprender/teoria/dos-cifras', 'Dos cifras en las que el manual se contradice'],
  ['/aprender/teoria/sensibilidad', 'Cuánto mueve un solo punto'],
  ['/aprender/teoria/perfil', 'El perfil: cada puntuación por separado'],
  ['/aprender/teoria/caso-del-manual', 'El caso del manual, con su error'],
  ['/aprender/teoria/no-esta', 'Esta pantalla no existe'],
  ['/aprender/tarjetas', 'Tarjetas de repaso'],
  ['/aprender/tarjetas?de=cartas', 'Tarjetas de repaso'],
  ['/aprender/preguntas', 'Preguntas'],
  ['/aprender/laberintos/registro', 'Qué se anota'],
  ['/aprender/laberintos/ejemplo', 'Ejemplo resuelto'],
  ['/aprender/senalamiento/calificacion', 'Cómo se califica'],
  ['/aprender/ordenamiento/ejemplo', 'Ejemplo resuelto'],
  ['/aprender/visoespacial/registro', 'Qué se anota'],
  ['/aprender/resta/calificacion', 'Cómo se califica'],
  ['/aprender/suma/mesa', 'La mesa'],
  ['/aprender/stroop-a/mide', 'Qué mide'],
  ['/aprender/stroop-a/calificacion', 'Cómo se califica'],
  ['/aprender/stroop-b/registro', 'Qué se anota'],
  ['/aprender/semanticas/registro', 'Qué se anota'],
  ['/aprender/semanticas/tipos', 'Los tres tipos'],
  ['/aprender/fluidez/calificacion', 'Cómo se cuenta'],
  ['/aprender/refranes/calificacion', 'Cuánto vale cada letra'],
  ['/aprender/juego/mesa', 'La mesa'],
  ['/aprender/juego/registro', 'Qué se anota'],
  ['/aprender/juego/calificacion', 'De los puntos a dos cifras'],
  ['/aprender/hanoi/calificacion', 'Movimientos y tiempo'],
  ['/aprender/metamemoria/registro', 'Qué se anota'],
  ['/aprender/metamemoria/calificacion', 'De más y de menos'],
  ['/aprender/cartas/mesa', 'La mesa'],
  ['/aprender/cartas/signos', 'Los cuatro signos'],
  ['/aprender/cartas/ejemplo', 'Ejemplo resuelto'],
  ['/practicar', 'Practicar'],
  ['/practicar/laberintos', 'Laberintos'],
  ['/practicar/cartas/mesa', 'Preparar la mesa'],
  ['/practicar/laberintos/mateo/demostracion?paso=14', 'Mateo, 7 años'],
  ['/practicar/cartas/ramon/demostracion?paso=55', 'Ramón, 71 años'],
  ['/practicar/cartas/diego/guiada', 'Diego, 13 años'],
  ['/practicar/laberintos/elvira/reto', 'Elvira, 68 años'],
  ['/practicar/senalamiento/octavio/demostracion?paso=20', 'Octavio, 70 años'],
  ['/practicar/ordenamiento/valeria/demostracion?paso=99', 'Valeria, 24 años'],
  ['/practicar/visoespacial/gonzalo/reto', 'Gonzalo, 63 años'],
  ['/practicar/resta/teresa/demostracion?paso=99', 'Teresa, 58 años'],
  ['/practicar/suma/renata/demostracion?paso=9', 'Renata, 8 años'],
  ['/practicar/stroop-a/carmen/demostracion?paso=12', 'Carmen, 69 años'],
  ['/practicar/stroop-b/rogelio/demostracion?paso=8', 'Rogelio, 57 años'],
  ['/practicar/semanticas/esteban/demostracion?paso=20', 'Esteban, 58 años'],
  ['/practicar/fluidez/marta/demostracion?paso=9', 'Marta, 62 años'],
  ['/practicar/refranes/ofelia/demostracion?paso=5', 'Ofelia, 68 años'],
  ['/practicar/juego/rodrigo/demostracion?paso=99', 'Rodrigo, 22 años'],
  ['/practicar/hanoi/raul/demostracion?paso=99', 'Raúl, 60 años'],
  ['/practicar/metamemoria/nicolas/demostracion?paso=99', 'Nicolás, 9 años'],
  ['/practicar/laboratorio', 'Laboratorio de calificación'],
  ['/practicar/laboratorio/no-esta', 'Esta pantalla no existe'],
  ['/practicar/simulacro', 'Simulacro completo'],
  ['/practicar/simulacro/6-7.3', 'Samuel, 7 años'],
  ['/practicar/simulacro/6-7.0', 'Esta pantalla no existe'],
  ['/practicar/repaso?regla=cartas.perseveracion', 'Perseveración'],
  ['/practicar/repaso', 'Nada por repetir'],
  ['/practicar/repaso?regla=no-esta', 'Esta pantalla no existe'],
  ['/aprender/laberintos/no-esta', 'Esta pantalla no existe'],
  ['/practicar/cartas/nadie/reto', 'Esta pantalla no existe'],
  ['/evaluaciones/no-esta', 'No encuentro esa evaluación'],
  ['/no-existe', 'Esta pantalla no existe'],
] as const

test('cada pantalla se abre con su título y cabe a lo ancho, también en un celular', async ({
  page,
}) => {
  const ancho = page.viewportSize()?.width ?? 0
  for (const [ruta, titulo] of PANTALLAS) {
    await page.goto(`/#${ruta}`)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(titulo)
    await expect(page).toHaveTitle(`${titulo} · BANFE-2`)
    // 320 px es también lo que queda en una computadora al ampliar la página al 400 %.
    for (const width of [ancho, 390, 320]) {
      await page.setViewportSize({ width, height: 900 })
      const sobra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      expect(sobra, `${ruta} a ${width} px`).toBeLessThanOrEqual(0)
    }
    await page.setViewportSize({ width: ancho, height: 900 })
  }
})

test('se llega a todo con el teclado y el foco sigue a la pantalla', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Saltar al contenido' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('main')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Nueva evaluación' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: 'Nueva evaluación' })).toBeFocused()
})

test('al recorrer con el tabulador, los mandos fijos nunca tapan lo enfocado', async ({ page }) => {
  /** Qué parte de lo enfocado se ve: se mira en nueve puntos. */
  const seVe = () =>
    page.evaluate(() => {
      const e = document.activeElement
      if (!e || e === document.body) return null
      const { left, top, width, height } = e.getBoundingClientRect()
      const partes = [0.15, 0.5, 0.85]
      const vistos = partes.flatMap((x) =>
        partes.filter((y) => {
          const encima = document.elementFromPoint(left + width * x, top + height * y)
          return encima && (e.contains(encima) || e.closest('label')?.contains(encima))
        }),
      )
      return { que: `${e.tagName} ${e.textContent?.trim().slice(0, 40)}`, puntos: vistos.length }
    })
  for (const height of [900, 640]) {
    for (const width of [page.viewportSize()!.width, 390]) {
      await page.setViewportSize({ width, height })
      for (const ruta of [
        '/practicar/suma/aurelio/demostracion?paso=9',
        '/practicar/hanoi/raul/demostracion?paso=99',
        '/evaluaciones/caso-del-manual',
      ]) {
        await page.goto(`/#${ruta}`)
        await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toBeVisible()
        for (const tecla of ['Tab', 'Shift+Tab']) {
          for (let i = 0; i < 60; i += 1) {
            await page.keyboard.press(tecla)
            const foco = await seVe()
            if (!foco) break
            expect(foco.puntos, `${ruta} a ${width}×${height}: ${foco.que}`).toBeGreaterThan(0)
          }
        }
      }
    }
  }
})

test('en el registro, Entrar y las flechas pasan de casilla', async ({ page }) => {
  await page.goto('/#/evaluaciones/caso-del-manual')
  const casillas = page.locator('input[data-variable]')
  await casillas.nth(0).focus()
  await page.keyboard.press('Enter')
  await expect(casillas.nth(1)).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(casillas.nth(2)).toBeFocused()
  await page.keyboard.press('ArrowUp')
  await expect(casillas.nth(1)).toBeFocused()
  await page.getByRole('button', { name: /^15 Efecto Stroop, forma B/ }).click()
  await expect(page.locator('input[data-variable^="stroopB"]').first()).toBeFocused()
})

test('el caso del manual se puede cambiar, no se guarda y se restablece', async ({ page }) => {
  await page.goto('/#/evaluaciones/caso-del-manual')
  const aciertos = page.locator('input[data-variable="stroopB_aciertos"]')
  await aciertos.fill('80')
  const total = page.getByRole('row', { name: 'Total' })
  // La segunda nota de los datos: con 80 aciertos el total baja a 360 → 54.
  await expect(total).toContainText(/360\s*54/)
  await page.getByRole('link', { name: 'Ver resultados' }).click()
  await expect(page.getByText('esto ya no es el caso impreso en el manual')).toBeVisible()
  await page.goBack()
  await page.getByRole('button', { name: 'Restablecer el caso' }).click()
  await expect(aciertos).toHaveValue('84')
  await aciertos.fill('80')
  await page.reload()
  await expect(aciertos).toHaveValue('84')
  await page.goto('/#/evaluaciones')
  await expect(page.getByText('Todavía no hay evaluaciones')).toBeVisible()
})

test('la apariencia elegida se conserva', async ({ page }) => {
  const papel = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor)
  await page.goto('/#/ajustes')
  await page.getByLabel('Claro').check()
  const claro = await papel()
  await page.getByLabel('Oscuro').check()
  const oscuro = await papel()
  expect(claro).not.toBe(oscuro)
  await page.reload()
  await expect(page.getByLabel('Oscuro')).toBeChecked()
  expect(await papel()).toBe(oscuro)
})

test('si el navegador bloquea los datos del sitio, lo explica en vez de quedar en blanco', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const negar = () => {
      throw new DOMException('Acceso denegado', 'SecurityError')
    }
    Object.defineProperty(window, 'localStorage', { get: negar })
    IDBFactory.prototype.open = negar
  })
  await page.goto('/')
  await expect(page.getByRole('alert')).toContainText('No puedo leer las evaluaciones')
  await page.goto('/#/resultados/caso-del-manual')
  await expect(page.getByRole('heading', { name: 'Puntuaciones totales' })).toBeVisible()
})

test('el resultado se imprime en cuatro hojas A4: dos verticales y dos apaisadas', async ({
  page,
}) => {
  await crear(page, { persona: 'P-001', edad: 55, escolaridad: 17, fecha: '2026-03-04' })
  await rellenar(page, CASO.naturales)
  await guardado(page)
  await page.getByRole('link', { name: 'Ver resultados' }).click()
  await expect(page.getByRole('heading', { name: 'Hoja de resumen' })).toBeVisible()
  await expect(page.getByText('Borrador de estudio')).toBeHidden()

  const pdf = (await page.pdf({ preferCSSPageSize: true })).toString('latin1')
  const hojas = [...pdf.matchAll(/\/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/g)].map(
    ([, ancho, alto]) => `${Math.round(Number(ancho))}×${Math.round(Number(alto))}`,
  )
  expect(hojas).toEqual(['595×842', '595×842', '842×595', '842×595'])

  await page.emulateMedia({ media: 'print' })
  await expect(page.getByText('Borrador de estudio')).toBeVisible()
  await expect(page.getByText('P-001 · 4 de marzo de 2026 · 31 a 55 años').first()).toBeVisible()
  await expect(page.getByRole('navigation')).toBeHidden()
  await expect(page.getByRole('button', { name: 'Imprimir' })).toBeHidden()
})
