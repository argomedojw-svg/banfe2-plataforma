// Qué no puede subirse nunca. Son funciones puras: se prueban en pruebas/revision.test.ts.

/** @typedef {{ ruta: string, motivo: string, linea?: number }} Hallazgo */

/** @type {[RegExp, string][]} */
const NOMBRES = [
  [/^material\//i, 'es material original y no se sube'],
  [/\.(docx?|pdf)$/i, 'es un documento original y no se sube'],
  [/(^|\/)(copia|evaluacion)-banfe2-/i, 'es una copia de seguridad o una evaluación exportada'],
  [/(^|\/)\.env(\.|$)/i, 'es un archivo de claves'],
  [/\.(pem|key|p12|pfx)$/i, 'es un archivo de claves'],
  [/(^|\/)(node_modules|dist|\.vercel)\//i, 'es una carpeta generada'],
]

/** @type {[RegExp, string][]} */
const CONTENIDOS = [
  [/\bgh[pousr]_[A-Za-z0-9]{30,}/, 'parece una clave de GitHub'],
  [/\bgithub_pat_[A-Za-z0-9_]{40,}/, 'parece una clave de GitHub'],
  [/\bsk-[A-Za-z0-9_-]{20,}/, 'parece una clave de API'],
  [/\bAKIA[0-9A-Z]{16}\b/, 'parece una clave de AWS'],
  [/\bAIza[0-9A-Za-z_-]{35}/, 'parece una clave de Google'],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'es una clave privada'],
  [/\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\./, 'parece un token de sesión'],
  [
    /\b(token|secret|password|contrase(ñ|n)a|api[_-]?key)\b["']?\s*[:=]\s*["'][^"'\s]{12,}["']/i,
    'parece una clave escrita en el código',
  ],
  [/"formato"\s*:\s*"banfe2-copia"/, 'contiene una copia de seguridad'],
  [/\bDNI\b\D{0,12}\d{8}\b/i, 'parece un DNI'],
]

const CORREO = /[A-Za-z0-9._%+-]+@([A-Za-z0-9-]+\.)+[A-Za-z]{2,}/g
const CORREO_PERMITIDO =
  /^git@github\.com$|@(users\.noreply\.github\.com|anthropic\.com|example\.(com|org))$/i

/** Una línea con esta marca se da por revisada a mano. */
const PERMITIDO = 'revision: permitido'

/**
 * @param {string} ruta
 * @returns {Hallazgo[]}
 */
export function revisarNombre(ruta) {
  return NOMBRES.filter(([patron]) => patron.test(ruta)).map(([, motivo]) => ({ ruta, motivo }))
}

/**
 * @param {string} ruta
 * @param {string} texto
 * @returns {Hallazgo[]}
 */
export function revisarContenido(ruta, texto) {
  /** @type {Hallazgo[]} */
  const hallazgos = []
  texto.split('\n').forEach((contenido, indice) => {
    if (contenido.includes(PERMITIDO)) return
    const linea = indice + 1
    for (const [patron, motivo] of CONTENIDOS) {
      if (patron.test(contenido)) hallazgos.push({ ruta, linea, motivo })
    }
    const correos = contenido.match(CORREO) ?? []
    if (correos.some((correo) => !CORREO_PERMITIDO.test(correo))) {
      hallazgos.push({ ruta, linea, motivo: 'contiene un correo electrónico' })
    }
  })
  return hallazgos
}

/**
 * Dueño y nombre del repositorio a partir de su dirección, o null si no se reconoce.
 * @param {string} direccion
 */
export function leerRepositorio(direccion) {
  const partes = /[/:]([^/:]+)\/([^/]+?)(\.git)?\/?$/.exec(direccion)
  return partes?.[1] && partes[2] ? { dueno: partes[1], nombre: partes[2] } : null
}
