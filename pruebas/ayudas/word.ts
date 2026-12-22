import { inflateRawSync } from 'node:zlib'

const FIN_DE_ZIP = 0x06054b50

/** Saca un archivo de un .docx, que por dentro es un zip. */
function extraer(zip: Buffer, nombre: string): string {
  let fin = zip.length - 22
  while (zip.readUInt32LE(fin) !== FIN_DE_ZIP) fin -= 1
  let entrada = zip.readUInt32LE(fin + 16)
  for (let i = zip.readUInt16LE(fin + 10); i > 0; i -= 1) {
    const [metodo, tamanio] = [zip.readUInt16LE(entrada + 10), zip.readUInt32LE(entrada + 20)]
    const largos = [28, 30, 32].map((sitio) => zip.readUInt16LE(entrada + sitio))
    const suyo = zip.toString('utf8', entrada + 46, entrada + 46 + largos[0]!)
    if (suyo === nombre) {
      const local = zip.readUInt32LE(entrada + 42)
      const datos = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28)
      const crudo = zip.subarray(datos, datos + tamanio)
      return (metodo === 0 ? crudo : inflateRawSync(crudo)).toString('utf8')
    }
    entrada += 46 + largos.reduce((suma, largo) => suma + largo, 0)
  }
  throw new Error(`El documento no contiene ${nombre}`)
}

const ENTIDADES: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&apos;': "'",
}

/** Iguala espacios y comillas, que Word cambia por su cuenta. Lo demás debe coincidir. */
export function igualar(texto: string): string {
  return texto
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

/** Los párrafos del documento, en orden y sin los que están vacíos. */
export function leerParrafos(docx: Buffer): string[] {
  const xml = extraer(docx, 'word/document.xml')
  return (xml.match(/<w:p[ >].*?<\/w:p>/gs) ?? [])
    .map((parrafo) =>
      igualar(
        [...parrafo.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>|<w:(?:tab|br)\/>/g)]
          .map(([, texto]) => texto ?? ' ')
          .join('')
          .replace(/&\w+;/g, (entidad) => ENTIDADES[entidad] ?? entidad),
      ),
    )
    .filter(Boolean)
}
