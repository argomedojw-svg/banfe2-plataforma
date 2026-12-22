/**
 * Dónde está abierta la aplicación. Cada dirección web tiene su propio almacén en el
 * navegador, así que las evaluaciones guardadas en una no aparecen en las otras.
 */
export type Entorno = 'produccion' | 'vista-previa' | 'local'

export const NOMBRE_ENTORNO: Record<Entorno, string> = {
  produccion: 'Producción',
  'vista-previa': 'Vista previa',
  local: 'Local',
}

/** Traduce la variable `VERCEL_ENV`. Fuera de Vercel no existe y el entorno es local. */
export function leerEntorno(vercelEnv: string): Entorno {
  if (vercelEnv === 'production') return 'produccion'
  if (vercelEnv === 'preview') return 'vista-previa'
  return 'local'
}
