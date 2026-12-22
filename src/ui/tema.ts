export type Tema = 'sistema' | 'claro' | 'oscuro'

const CLAVE = 'banfe2-tema'

export function leerTema(): Tema {
  const guardado = localStorage.getItem(CLAVE)
  return guardado === 'claro' || guardado === 'oscuro' ? guardado : 'sistema'
}

export function aplicarTema(tema: Tema): void {
  if (tema === 'sistema') delete document.documentElement.dataset.tema
  else document.documentElement.dataset.tema = tema
}

export function guardarTema(tema: Tema): void {
  localStorage.setItem(CLAVE, tema)
  aplicarTema(tema)
}
