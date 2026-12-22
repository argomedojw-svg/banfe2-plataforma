import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { leerEntorno } from '../src/entorno'
import vercel from '../vercel.json'

const cabeceras = new Map(
  vercel.headers.flatMap((regla) => regla.headers.map(({ key, value }) => [key, value] as const)),
)
const pagina = readFileSync('index.html', 'utf8')

describe('condiciones para publicar', () => {
  it('pide a los buscadores que no indexen, en la cabecera y en la página', () => {
    expect(vercel.headers[0]?.source).toBe('/(.*)')
    expect(cabeceras.get('X-Robots-Tag')).toContain('noindex')
    expect(pagina).toMatch(/<meta name="robots" content="noindex/)
  })

  it('impide que el navegador se conecte a otros dominios', () => {
    const politica = cabeceras.get('Content-Security-Policy') ?? ''
    expect(politica).toContain("default-src 'none'")
    expect(politica).toContain("connect-src 'self'")
    expect(politica).not.toMatch(/https?:|\*|unsafe/)
    expect(pagina).not.toMatch(/(src|href)="(https?:)?\/\//)
  })

  it('no publica si fallan las pruebas', () => {
    expect(vercel.buildCommand).toBe('npm run verificar && npm run build')
  })
})

it('distingue producción, vista previa y local', () => {
  expect(leerEntorno('production')).toBe('produccion')
  expect(leerEntorno('preview')).toBe('vista-previa')
  expect(leerEntorno('')).toBe('local')
})
