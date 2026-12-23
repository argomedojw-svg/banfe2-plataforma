#!/usr/bin/env node
/*
 * Comprueba, sin sesión iniciada, que la aplicación publicada pide inicio de sesión.
 * Se ejecuta tras cada publicación con `npm run acceso`.
 */
import { fileURLToPath } from 'node:url'

const PUBLICADAS = [
  'https://banfe2-plataforma.vercel.app',
  'https://banfe2-plataforma-git-vista-previa-brunoargomedo.vercel.app',
]
/** La página, el archivo de baremos y las láminas. */
export const RUTAS = [
  '/',
  '/datos/baremos.js',
  '/laminas/lamina-1.png',
  '/laminas/lamina-2.svg',
  '/laminas/lamina-3.png',
]

/**
 * Solo cuenta como protegida la respuesta que exige entrar: un 401 o el desvío a vercel.com.
 * Un 404 no vale, porque puede ser Vercel buscando el archivo para cualquiera.
 * @param {number} estado
 * @param {string | null} destino Cabecera `location`
 */
export function pideSesion(estado, destino) {
  if (estado === 401) return true
  if (estado < 300 || estado > 399 || !destino || !URL.canParse(destino)) return false
  return new URL(destino).origin === 'https://vercel.com'
}

/** @param {URL} url */
async function comprobar(url) {
  try {
    const respuesta = await fetch(url, { redirect: 'manual' })
    const protegida = pideSesion(respuesta.status, respuesta.headers.get('location'))
    const error = respuesta.headers.get('x-vercel-error')
    return { protegida, detalle: `${respuesta.status}${error ? ` ${error}` : ''}` }
  } catch (fallo) {
    const causa = fallo instanceof Error ? (fallo.cause ?? fallo) : fallo
    return { protegida: false, detalle: `sin respuesta: ${causa}` }
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const direcciones = process.argv.length > 2 ? process.argv.slice(2) : PUBLICADAS
  for (const direccion of direcciones) {
    for (const ruta of RUTAS) {
      const url = new URL(ruta, direccion)
      const { protegida, detalle } = await comprobar(url)
      if (!protegida) process.exitCode = 1
      console.log(`${protegida ? '✓ pide sesión  ' : '✕ SIN PROTEGER'}  ${url}  (${detalle})`)
    }
  }
}
