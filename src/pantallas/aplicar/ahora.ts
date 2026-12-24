import { useEffect, useState } from 'react'

const CADA_MS = 100

/** La hora del equipo, que se vuelve a mirar mientras algo corre. Lo que marca sale de restarla. */
export function useAhora(corre: boolean): number {
  const [ahora, setAhora] = useState(Date.now)
  useEffect(() => {
    if (!corre) return
    const mirar = () => setAhora(Date.now())
    mirar()
    const espera = setInterval(mirar, CADA_MS)
    // En segundo plano el navegador espacia los avisos: al volver se mira enseguida.
    document.addEventListener('visibilitychange', mirar)
    return () => {
      clearInterval(espera)
      document.removeEventListener('visibilitychange', mirar)
    }
  }, [corre])
  return ahora
}

/** Que la pantalla de la tableta no se apague con el cronómetro en marcha. */
export function useSinApagar(corre: boolean): void {
  useEffect(() => {
    if (!corre) return
    let vigente = true
    let candado: WakeLockSentinel | undefined
    async function pedir(): Promise<void> {
      if (document.visibilityState !== 'visible') return
      try {
        const nuevo = await navigator.wakeLock?.request('screen')
        if (vigente) candado = nuevo
        else await nuevo?.release()
      } catch {
        // Sin permiso o con poca batería se apagará, pero el tiempo se sigue midiendo igual.
      }
    }
    const alVolver = () => void pedir()
    void pedir()
    document.addEventListener('visibilitychange', alVolver)
    return () => {
      vigente = false
      document.removeEventListener('visibilitychange', alVolver)
      void candado?.release()
    }
  }, [corre])
}
