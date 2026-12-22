#!/usr/bin/env node
/*
 * Revisa lo que está por subir. Se ejecuta solo antes de cada `git push` (.githooks/pre-push)
 * y a mano con `npm run revisar`. Bloquea si:
 *   1. el destino no es banfe2-plataforma o el repositorio dejó de ser privado;
 *   2. algún commit nuevo contiene claves, datos de personas o material original.
 * Mira cada commit y no solo el estado final: una clave borrada después también se sube.
 */
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { leerRepositorio, revisarContenido, revisarNombre } from './reglas-revision.mjs'

const REPOSITORIO = 'banfe2-plataforma'

/** @param {string[]} argumentos */
const git = (...argumentos) =>
  execFileSync('git', argumentos, { maxBuffer: 2 ** 28, stdio: ['ignore', 'pipe', 'ignore'] })

/** @param {string[]} argumentos */
function gitOpcional(...argumentos) {
  try {
    return git(...argumentos).toString().trim()
  } catch {
    return ''
  }
}

/** Qué se va a subir: git se lo pasa al gancho por la entrada estándar. A mano, la rama actual. */
function puntasPorSubir() {
  if (!process.argv.includes('--destino')) return ['HEAD']
  return readFileSync(0, 'utf8')
    .split('\n')
    .map((linea) => linea.split(' ')[1] ?? '')
    .filter((commit) => /[1-9a-f]/.test(commit))
}

/** @param {string} direccion */
function revisarDestino(direccion) {
  const repositorio = leerRepositorio(direccion)
  if (repositorio?.nombre !== REPOSITORIO) {
    return [`El destino es «${direccion}», no ${REPOSITORIO}.`]
  }
  try {
    const privado = execFileSync(
      'gh',
      ['api', `repos/${repositorio.dueno}/${repositorio.nombre}`, '--jq', '.private'],
      { stdio: ['ignore', 'pipe', 'ignore'] },
    )
    if (privado.toString().trim() === 'true') return []
    return [
      `${repositorio.dueno}/${repositorio.nombre} NO es privado. Se cambia en GitHub: ` +
        'Settings → General → Danger Zone → Change repository visibility.',
    ]
  } catch {
    console.warn('Aviso: no pude comprobar si el repositorio sigue siendo privado (falta gh o su sesión).')
    return []
  }
}

/** @param {string} commit */
function* archivosDe(commit) {
  // Pares «metadatos, ruta» separados por \0. Con -m también se miran las fusiones.
  const partes = git(
    ...['diff-tree', '-r', '-m', '--root', '--no-commit-id', '--no-renames'],
    ...['--diff-filter=AMT', '--raw', '-z', commit],
  )
    .toString()
    .split('\0')
  for (let i = 0; i + 1 < partes.length; i += 2) {
    const objeto = partes[i]?.split(' ')[3]
    const ruta = partes[i + 1]
    if (objeto && ruta) yield { objeto, ruta }
  }
}

const posicion = process.argv.indexOf('--destino')
const destino =
  posicion > 0 ? (process.argv[posicion + 1] ?? '') : gitOpcional('remote', 'get-url', 'origin')

const problemasDeDestino = destino ? revisarDestino(destino) : []
/** @type {string[]} */
const problemasDeContenido = []

const puntas = puntasPorSubir()
const commits = puntas.length
  ? git('rev-list', ...puntas, '--not', '--remotes').toString().split('\n').filter(Boolean)
  : []

const vistos = new Set()
for (const commit of commits) {
  for (const { objeto, ruta } of archivosDe(commit)) {
    const clave = `${objeto}:${ruta}`
    if (vistos.has(clave)) continue
    vistos.add(clave)

    const datos = git('cat-file', 'blob', objeto)
    const hallazgos = revisarNombre(ruta)
    if (!datos.includes(0)) hallazgos.push(...revisarContenido(ruta, datos.toString('utf8')))
    for (const { motivo, linea } of hallazgos) {
      problemasDeContenido.push(`${ruta}${linea ? `:${linea}` : ''} ${motivo} (commit ${commit.slice(0, 7)})`)
    }
  }
}

const problemas = [...problemasDeDestino, ...problemasDeContenido]
if (problemas.length > 0) {
  console.error(`\nNo se sube nada. ${problemas.length} problema(s):`)
  for (const problema of problemas) console.error(`  ✕ ${problema}`)
  if (problemasDeContenido.length > 0) {
    console.error('\nSi es una falsa alarma en el contenido, añade «revision: permitido» en esa línea.')
  }
  process.exit(1)
}
console.log(`Revisión superada: ${commits.length} commit(s) y ${vistos.size} archivo(s).`)
