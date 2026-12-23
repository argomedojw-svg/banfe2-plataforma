const DIA = new Intl.DateTimeFormat('es', { dateStyle: 'long', timeZone: 'UTC' })
const DIA_CORTO = new Intl.DateTimeFormat('es', { dateStyle: 'medium', timeZone: 'UTC' })
const MOMENTO = new Intl.DateTimeFormat('es', { dateStyle: 'medium', timeStyle: 'short' })

/** «22 de diciembre de 2026», a partir de AAAA-MM-DD. */
export function escribirDia(fecha: string, forma: 'largo' | 'corto' = 'largo'): string {
  return (forma === 'largo' ? DIA : DIA_CORTO).format(new Date(`${fecha}T00:00:00Z`))
}

/** Fecha y hora del equipo, a partir de un momento ISO. */
export function escribirMomento(momento: string): string {
  return MOMENTO.format(new Date(momento))
}

/** Hoy según el reloj del equipo, no según el de Greenwich. */
export function hoy(): string {
  const ahora = new Date()
  const dos = (n: number) => String(n).padStart(2, '0')
  return `${ahora.getFullYear()}-${dos(ahora.getMonth() + 1)}-${dos(ahora.getDate())}`
}

/** «1 decisión», «3 decisiones» */
export function contar(cantidad: number, singular: string, plural: string): string {
  return `${cantidad} ${cantidad === 1 ? singular : plural}`
}

/** «a, b y c» */
export function enumerar(partes: readonly string[]): string {
  // El navegador cambia «y» por «e» ante una i, pero no si la precede una comilla.
  return new Intl.ListFormat('es').format(partes).replace(/ y («h?[ií][^e])/i, ' e $1')
}

/** Para empezar una frase con algo que se escribe en minúscula: «el martillo». */
export function conMayuscula(texto: string): string {
  return texto.replace(/\p{L}/u, (letra) => letra.toUpperCase())
}

/** Para seguir una frase con algo que se escribe en mayúscula: «N.º de ensayo». */
export function conMinuscula(texto: string): string {
  return texto.replace(/\p{L}/u, (letra) => letra.toLowerCase())
}

export function escribirReloj(segundos: number): string {
  const enteros = Math.round(segundos)
  return `${Math.floor(enteros / 60)}:${String(enteros % 60).padStart(2, '0')}`
}

/** Con punto decimal, como el manual, dos decimales como mucho y su signo menos: «−12». */
export function escribirNumero(valor: number): string {
  return String(Math.round(valor * 100) / 100).replace('-', '−')
}

/**
 * Si una cifra escrita es la que tocaba. Con decimales vale redondear o cortar donde se quiera:
 * 4.75 puede escribirse 4.8 o 4.7, pero no 4.72.
 */
export function esLaMismaCifra(escrita: number, correcta: number): boolean {
  const decimales = String(escrita).split('.')[1]?.length ?? 0
  const diferencia = Math.abs(escrita - correcta)
  return diferencia < 1e-9 || (decimales > 0 && diferencia < 10 ** -decimales - 1e-9)
}
