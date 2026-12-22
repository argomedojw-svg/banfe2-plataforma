/** Cifrado de las copias de seguridad con las funciones del navegador (Web Crypto). */

export interface Cifrado {
  derivacion: 'PBKDF2-SHA-256'
  iteraciones: number
  sal: string
  algoritmo: 'AES-GCM-256'
  vector: string
  contenido: string
}

// Mínimo que recomienda OWASP para PBKDF2 con SHA-256. Encarece probar contraseñas.
const ITERACIONES = 600_000
const MAXIMO_DE_ITERACIONES = 10_000_000

export class ClaveIncorrecta extends Error {
  override name = 'ClaveIncorrecta'
}

function aBase64(bytes: Uint8Array): string {
  let binario = ''
  for (const byte of bytes) binario += String.fromCharCode(byte)
  return btoa(binario)
}

function deBase64(texto: string): Uint8Array<ArrayBuffer> {
  return Uint8Array.from(atob(texto), (caracter) => caracter.charCodeAt(0))
}

async function derivar(
  clave: string,
  sal: Uint8Array<ArrayBuffer>,
  iteraciones: number,
): Promise<CryptoKey> {
  // Una tilde se puede escribir de dos formas: sin igualarlas, la misma contraseña falla
  // en otro equipo.
  const material = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(clave.normalize('NFC')),
    'PBKDF2',
    false,
    ['deriveKey'],
  )
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt: sal, iterations: iteraciones },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}

/** `asociado` viaja sin cifrar, pero si alguien lo cambia el archivo deja de abrirse. */
export async function cifrar(texto: string, clave: string, asociado: string): Promise<Cifrado> {
  const sal = crypto.getRandomValues(new Uint8Array(16))
  const vector = crypto.getRandomValues(new Uint8Array(12))
  const codificador = new TextEncoder()
  const contenido = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: vector, additionalData: codificador.encode(asociado) },
    await derivar(clave, sal, ITERACIONES),
    codificador.encode(texto),
  )
  return {
    derivacion: 'PBKDF2-SHA-256',
    iteraciones: ITERACIONES,
    sal: aBase64(sal),
    algoritmo: 'AES-GCM-256',
    vector: aBase64(vector),
    contenido: aBase64(new Uint8Array(contenido)),
  }
}

export async function descifrar(
  { derivacion, iteraciones, sal, algoritmo, vector, contenido }: Cifrado,
  clave: string,
  asociado: string,
): Promise<string> {
  if (
    derivacion !== 'PBKDF2-SHA-256' ||
    algoritmo !== 'AES-GCM-256' ||
    !(iteraciones > 0 && iteraciones <= MAXIMO_DE_ITERACIONES)
  ) {
    throw new TypeError('La copia usa un cifrado que esta versión no conoce')
  }
  const llave = await derivar(clave, deBase64(sal), iteraciones)
  try {
    const abierto = await crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: deBase64(vector),
        additionalData: new TextEncoder().encode(asociado),
      },
      llave,
      deBase64(contenido),
    )
    return new TextDecoder().decode(abierto)
  } catch {
    // AES-GCM no distingue una contraseña equivocada de un archivo alterado.
    throw new ClaveIncorrecta('La contraseña no es correcta o el archivo está dañado')
  }
}
