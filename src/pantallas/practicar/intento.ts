import { useState } from 'react'
import type { IdRegla } from '../../contenido/reglas'
import { estudio, useEstudio, type Intento } from '../../estudio'
import type { Modo } from '../../practica/tipos'

/** Lo que se contesta de una vez: qué reglas salieron bien y cuáles mal, a la primera. */
export interface Resultado {
  bien: readonly IdRegla[]
  mal: readonly IdRegla[]
}

type Datos = Pick<Intento, 'subprueba' | 'caso'> & { nivel: Modo }

export const empezar = (datos: Datos): Intento => ({
  id: crypto.randomUUID(),
  fecha: new Date().toISOString(),
  terminado: false,
  reglas: {},
  ...datos,
})

/** Va guardando un intento a medida que se contesta. La copia al día es la de la tienda. */
export function useIntento(crear: () => Intento) {
  const [inicial] = useState(crear)
  const suyo = (intentos: readonly Intento[]) =>
    intentos.find(({ id }) => id === inicial.id) ?? inicial
  const intento = suyo(useEstudio().intentos)

  const guardar = (cambio: (antes: Intento) => Partial<Intento>) => {
    const antes = suyo(estudio.leer().intentos)
    estudio.anotar({ ...antes, ...cambio(antes) })
  }

  return {
    intento,
    guardar,
    contestar({ bien, mal }: Resultado) {
      guardar((antes) => {
        const reglas = { ...antes.reglas }
        const sumar = (regla: IdRegla, bienes: number, males: number) => {
          const { bien: b, mal: m } = reglas[regla] ?? { bien: 0, mal: 0 }
          reglas[regla] = { bien: b + bienes, mal: m + males }
        }
        bien.forEach((regla) => sumar(regla, 1, 0))
        mal.forEach((regla) => sumar(regla, 0, 1))
        return { reglas }
      })
    },
  }
}
