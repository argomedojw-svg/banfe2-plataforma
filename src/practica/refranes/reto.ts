import { LIMITE_DE_REFRANES, puntosDeRefran, type OpcionDeRefran } from '../../motor'
import { escribirNumero } from '../../ui/textos'
import { detenerse, type Momento, type Reto } from '../reto'
import { elegidaEn, type CasoDeRefranes } from './casos'
import { decidirEdad, decidirSiLee, decidirVozAlta, HOJA_A_LA_VISTA, type MesaDeRefranes } from './guion'
import { explicarPuntos, reglaDePuntos, totalesDeRefranes, type HojaDeRefranes } from './hoja'

function momentosDe(caso: CasoDeRefranes): Momento[] {
  const { persona, termina, noVe, enSilencio } = caso
  return [
    ...decidirEdad(persona).map((una) => detenerse('Antes de empezar', una)),
    ...(noVe ? [detenerse('Antes de empezar', decidirSiLee(caso))] : []),
    {
      tipo: 'acto',
      donde: 'Aplicación',
      antes:
        'Di la consigna en voz alta, de memoria: al final podrás compararla. Con «Comience», pon en marcha el cronómetro. En cada refrán, marca la letra que elija.',
      empezar: 'Comience',
      termina,
      reloj: {
        limite: LIMITE_DE_REFRANES,
        casilla: 'tiempo',
        reglas: { limite: 'refranes.limite', tiempo: 'refranes.tiempo' },
      },
    },
    ...(enSilencio === null
      ? []
      : [detenerse('Durante la aplicación', decidirVozAlta(enSilencio))]),
  ]
}

const nombrar = (elegida: OpcionDeRefran | null) => (elegida === null ? 'Sin anotar' : `La ${elegida}`)

export const RETO_DE_REFRANES: Reto<CasoDeRefranes, MesaDeRefranes, HojaDeRefranes> = {
  momentos: momentosDe,
  mesaEn(caso, momento, segundo) {
    const momentos = momentosDe(caso)
    if (momento >= momentos.length) return null
    if (momentos[momento]!.tipo !== 'acto' || segundo === null) return HOJA_A_LA_VISTA
    const lugar = caso.respuestas.findLastIndex(({ lee }) => lee <= segundo)
    if (lugar < 0) return HOJA_A_LA_VISTA
    const { elige } = caso.respuestas[lugar]!
    const elegida = elige.findLast((una) => una.segundo <= segundo)?.opcion ?? null
    return { numero: lugar + 1, elegida, voz: elegida && `La ${elegida}` }
  },
  totales: (_caso, hoja) => totalesDeRefranes(hoja),
  cotejarHoja(cotejo, { respuestas }, { elegidas, puntos }) {
    respuestas.forEach((respuesta, i) => {
      const numero = i + 1
      const donde = `Refrán ${numero}`
      const correcta = elegidaEn(respuesta)
      const suya = elegidas[i] ?? null
      const dudosa = respuesta.elige.length > 1 && respuesta.elige.some(({ opcion }) => opcion === suya)
      // Si cambia de respuesta, el manual no dice cuál vale: se acepta cualquiera de las dos.
      if (!dudosa && (correcta !== null || suya !== null)) {
        cotejo.comparar({
          regla: 'refranes.registro',
          donde,
          tuyo: nombrar(suya),
          correcto: nombrar(correcta),
          porque:
            correcta === null
              ? 'No llegó a elegir ninguna antes del límite.'
              : 'Se registra la opción que dice la persona.',
        })
      }
      const suyos = puntos[i] ?? null
      if (suyos === null || suya === null) return
      const escribir = (valor: number) => `${escribirNumero(valor)} por la ${suya}`
      cotejo.comparar({
        regla: reglaDePuntos(numero, suya),
        donde,
        tuyo: escribir(suyos),
        correcto: escribir(puntosDeRefran(numero, suya)),
        porque: explicarPuntos(numero, suya),
      })
    })
  },
  consignas: () => [{ cuando: 'Con la hoja de los refranes delante', cita: 'refranes.consigna' }],
}
