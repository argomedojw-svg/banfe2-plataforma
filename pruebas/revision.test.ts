import { describe, expect, it } from 'vitest'
import { leerRepositorio, revisarContenido, revisarNombre } from '../scripts/reglas-revision.mjs'

// Las claves falsas se arman por partes para que la propia revisión no las tome por reales.
const falsa = (...partes: string[]) => partes.join('')

describe('nombres que nunca se suben', () => {
  it.each([
    'material/banfe2_datos.json',
    'docs/manual.docx',
    'src/contenido/laminas.PDF',
    'copia-banfe2-2026-12-22.json',
    'descargas/evaluacion-banfe2-P-014.json',
    '.env',
    '.env.local',
    'certificado.pem',
    'dist/index.html',
  ])('bloquea %s', (ruta) => {
    expect(revisarNombre(ruta)).toHaveLength(1)
  })

  it.each(['src/main.tsx', 'docs/plan.md', 'src/datos/banfe2_datos.json', 'src/entorno.ts'])(
    'deja pasar %s',
    (ruta) => {
      expect(revisarNombre(ruta)).toEqual([])
    },
  )
})

describe('contenido que nunca se sube', () => {
  it.each([
    ['clave de GitHub', falsa('gh', 'p_', 'a1B2'.repeat(9))],
    ['clave de API', falsa('sk', '-', 'abcd1234'.repeat(4))],
    ['clave privada', falsa('-----BEGIN ', 'PRIVATE KEY-----')],
    ['clave en el código', falsa('const token', ' = "', 'x9'.repeat(10), '"')],
    ['copia de seguridad', falsa('{ "formato"', ': "banfe2-copia" }')],
    ['DNI', falsa('DNI', ': ', '1234', '5678')],
    ['correo', falsa('persona', '@', 'correo.pe')],
  ])('bloquea: %s', (_, texto) => {
    expect(revisarContenido('archivo.txt', `primera línea\n${texto}`)).toMatchObject([{ linea: 2 }])
  })

  it('no confunde código normal con datos sensibles', () => {
    const texto = [
      'const clave = "laberintos_sin_salida"',
      'Co-Authored-By: Claude <noreply@anthropic.com>',
      'react@19.3.1 y @fontsource-variable/archivo@5.3.1',
      'git@github.com:ana/banfe2-plataforma.git',
    ].join('\n')
    expect(revisarContenido('archivo.ts', texto)).toEqual([])
  })

  it('respeta la marca de revisión manual', () => {
    const linea = falsa('persona', '@', 'correo.pe', ' // revision: permitido')
    expect(revisarContenido('archivo.ts', linea)).toEqual([])
  })
})

it.each([
  ['https://github.com/ana/banfe2-plataforma', 'ana', 'banfe2-plataforma'],
  ['https://github.com/ana/banfe2-plataforma.git', 'ana', 'banfe2-plataforma'],
  ['git@github.com:ana/otro-repositorio.git', 'ana', 'otro-repositorio'],
])('lee el dueño y el nombre de %s', (direccion, dueno, nombre) => {
  expect(leerRepositorio(direccion)).toEqual({ dueno, nombre })
})
