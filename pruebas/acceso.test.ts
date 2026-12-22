import { expect, it } from 'vitest'
import { pideSesion } from '../scripts/comprobar-acceso.mjs'

it.each([
  ['401', 401, null, true],
  ['desvío al inicio de sesión de Vercel', 302, 'https://vercel.com/sso-api?url=x', true],
  ['página servida', 200, null, false],
  ['archivo no encontrado', 404, null, false],
  ['desvío a otra página del mismo sitio', 308, '/inicio', false],
  ['desvío a un dominio parecido', 302, 'https://vercel.com.ejemplo.org/', false],
])('%s', (_, estado, destino, esperado) => {
  expect(pideSesion(estado, destino)).toBe(esperado)
})
