export type Tema = 'sistema' | 'claro' | 'oscuro'

const CLAVE = 'banfe2-tema'

export function leerTema(): Tema {
  try {
    const guardado = localStorage.getItem(CLAVE)
    return guardado === 'claro' || guardado === 'oscuro' ? guardado : 'sistema'
  } catch {
    // El navegador bloquea los datos del sitio. La aplicación tiene que abrirse igual: es ella
    // la que explica por qué no puede guardar evaluaciones.
    return 'sistema'
  }
}

export function aplicarTema(tema: Tema): void {
  if (tema === 'sistema') delete document.documentElement.dataset.tema
  else document.documentElement.dataset.tema = tema
}

export function guardarTema(tema: Tema): void {
  aplicarTema(tema)
  try {
    localStorage.setItem(CLAVE, tema)
  } catch {
    // Vale hasta recargar.
  }
}
