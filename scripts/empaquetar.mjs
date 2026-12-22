#!/usr/bin/env node
/*
 * Prepara la copia local para Windows en `paquete/BANFE-2/`: la aplicación compilada, el
 * lanzador y las cabeceras de seguridad. Se copia la carpeta entera y se abre Iniciar-BANFE.bat.
 */
import { execFileSync } from 'node:child_process'
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'

const DESTINO = 'paquete/BANFE-2'

process.chdir(fileURLToPath(new URL('..', import.meta.url)))

const version = execFileSync('git', ['rev-parse', '--short=7', 'HEAD']).toString().trim()
const conCambios = execFileSync('git', ['status', '--porcelain']).toString().trim() !== ''

await build({
  logLevel: 'warn',
  define: { __VERSION_COMPILADA__: JSON.stringify(conCambios ? `${version} con cambios` : version) },
  build: { outDir: `${DESTINO}/aplicacion`, emptyOutDir: true },
})

/**
 * El Windows PowerShell que trae el sistema lee mal las tildes si falta la marca de UTF-8. El
 * símbolo del sistema, al revés, tropieza con ella.
 *
 * @param {string} nombre
 * @param {string} marca
 */
function copiarTexto(nombre, marca) {
  const texto = readFileSync(`local/${nombre}`, 'utf8').replace(/\r?\n/g, '\r\n')
  writeFileSync(`${DESTINO}/${nombre}`, marca + texto)
}

copiarTexto('Iniciar-BANFE.bat', '')
copiarTexto('servidor.ps1', '\uFEFF')
copiarTexto('LEEME.txt', '\uFEFF')
copyFileSync('vercel.json', `${DESTINO}/vercel.json`)

console.log(`Listo en ${DESTINO}, versión ${version}${conCambios ? ' con cambios sin guardar' : ''}.`)
