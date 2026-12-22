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
  return new Intl.ListFormat('es').format(partes)
}

export function escribirReloj(segundos: number): string {
  const enteros = Math.round(segundos)
  return `${Math.floor(enteros / 60)}:${String(enteros % 60).padStart(2, '0')}`
}
