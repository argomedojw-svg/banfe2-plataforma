import type { Figura } from '../../motor'
import { cotejarSecuencia } from '../ensayos'
import { conArticulo, LAMINA_QUIETA, type MesaDeLamina1 } from '../figuras'
import { detenerse, type Momento, type Reto } from '../reto'
import { totalesDeSenalamiento } from './calificacion'
import { figurasDe, LIMITE, type CasoDeSenalamiento, type HojaDeSenalamiento } from './casos'
import { decidirSiEmpieza, decidirSiNombra } from './guion'

function momentosDe(caso: CasoDeSenalamiento): Momento[] {
  const { persona, termina, nombra } = caso
  return [
    detenerse('Antes de empezar', decidirSiEmpieza(caso)),
    {
      tipo: 'acto',
      donde: 'Aplicación',
      antes:
        'Di la consigna en voz alta, de memoria: al final podrás compararla. Pulsa las figuras de tu hoja en el orden en que las señale.',
      empezar: 'Decir «Puede empezar»',
      termina,
      reloj: {
        limite: LIMITE,
        casilla: 'tiempo',
        reglas: { limite: 'senalamiento.limite', tiempo: 'senalamiento.tiempo' },
      },
    },
    ...(nombra === null ? [] : [detenerse('Durante la aplicación', decidirSiNombra(persona.nombre))]),
  ]
}

export const RETO_DE_SENALAMIENTO: Reto<CasoDeSenalamiento, MesaDeLamina1, HojaDeSenalamiento> = {
  momentos: momentosDe,
  mesaEn({ senalamientos, nombra }, _momento, segundo) {
    if (segundo === null) return LAMINA_QUIETA
    const hechos = senalamientos.filter((uno) => uno.segundo <= segundo)
    const figura = hechos.at(-1)?.figura ?? null
    return { ...LAMINA_QUIETA, dedo: figura, voz: hechos.length === nombra ? figura : null }
  },
  totales: (_caso, { senaladas }) => totalesDeSenalamiento(senaladas),
  cotejarHoja(cotejo, caso, { senaladas }) {
    cotejarSecuencia<Figura>(cotejo, {
      donde: 'Señalamiento',
      regla: 'senalamiento.registro',
      suya: senaladas,
      correcta: figurasDe(caso),
      escribir: conArticulo,
      noEsta: 'Nada: no la señaló',
      porque: 'Cada figura lleva el número del momento en que la señaló.',
    })
  },
  consignas: () => [
    { cuando: 'Con la lámina 1 delante', cita: 'senalamiento.consigna' },
    { cuando: 'Lo que pide el manual después', cita: 'senalamiento.repita' },
  ],
}
