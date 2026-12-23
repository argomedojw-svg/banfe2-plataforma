import { LIMITE_DE_SEMANTICAS } from '../../motor'
import { conMayuscula } from '../../ui/textos'
import { detenerse, type Momento, type Reto } from '../reto'
import type { Cotejo } from '../tipos'
import { conArticulo, LAMINA_3_QUIETA, type MesaDeLamina3 } from './animales'
import { estaEnLaLamina, type CasoDeSemanticas, type GrupoDicho } from './casos'
import { decidirSiPregunta, decidirSiTermina } from './guion'
import {
  llegaADos,
  reglaDeTipo,
  totalesDeSemanticas,
  transcribirGrupo,
  type GrupoAnotado,
  type HojaDeSemanticas,
} from './hoja'

const APLICACION = 0

function momentosDe(caso: CasoDeSemanticas): Momento[] {
  const { persona, seRinde } = caso
  return [
    {
      tipo: 'acto',
      donde: 'Aplicación',
      antes:
        'Di la consigna en voz alta, de memoria: al final podrás compararla. La aplicación escribe lo que oigas; a ti te toca dar a cada grupo su tipo, tachar lo que no corresponda y avisar cuando se cumpla el tiempo.',
      empezar: 'Comience',
      // Nadie termina por su cuenta: se dan los cinco minutos.
      termina: null,
      reloj: {
        limite: LIMITE_DE_SEMANTICAS,
        casilla: null,
        reglas: { limite: 'semanticas.limite', tiempo: 'semanticas.limite' },
      },
    },
    detenerse('Durante la aplicación', decidirSiPregunta(caso)),
    ...(seRinde
      ? [detenerse('Durante la aplicación', decidirSiTermina(persona, seRinde.dice))]
      : []),
  ]
}

/** Solo se corrige lo que el manual resuelve: lo demás vale como lo decida quien practica. */
function cotejarGrupo(
  cotejo: Cotejo,
  grupo: GrupoDicho,
  { tipo, tachados, repite, animales }: GrupoAnotado,
  lugar: number,
  grupos: readonly GrupoDicho[],
): void {
  const donde = `Grupo ${lugar}, «${grupo.criterio}»`
  const elegible = (suyo: number | null) => suyo === grupo.repite || suyo === grupo.seParece
  if (!elegible(repite) || grupo.repite !== null) {
    const escribir = (cual: number | null) =>
      cual === null ? 'Categoría nueva' : `Se junta con el grupo ${cual + 1}`
    cotejo.comparar({
      regla: 'semanticas.repetida',
      donde,
      tuyo: escribir(repite),
      correcto: escribir(grupo.repite),
      porque:
        grupo.repite === null
          ? `«${grupo.criterio}» y «${grupos[repite!]?.criterio}» no son el mismo criterio.`
          : 'Repite el criterio con otros animales: es una sola categoría.',
    })
  }
  if (repite === null && grupo.repite === null && grupo.tipo !== null && llegaADos(grupo)) {
    cotejo.comparar({
      regla: reglaDeTipo(grupo.tipo),
      donde,
      tuyo: tipo === null ? 'Sin tipo' : conMayuscula(tipo),
      correcto: conMayuscula(grupo.tipo),
      porque: grupo.lecturas[tipo ?? grupo.tipo],
    })
  }
  for (const nombre of animales) {
    const tachado = tachados.includes(nombre)
    const motivo = grupo.ajenos[nombre]
    if (!estaEnLaLamina(nombre) || (motivo === undefined && !tachado)) continue
    const suyo = conMayuscula(conArticulo(nombre))
    cotejo.comparar({
      regla: 'semanticas.corresponde',
      donde,
      tuyo: tachado ? `${suyo}, no cuenta` : `${suyo}, cuenta`,
      correcto: motivo === undefined ? `${suyo}, cuenta` : `${suyo}, no cuenta`,
      porque: motivo ?? `Corresponde a «${grupo.criterio}» y está en la lámina.`,
    })
  }
}

export const RETO_DE_SEMANTICAS: Reto<CasoDeSemanticas, MesaDeLamina3, HojaDeSemanticas> = {
  momentos: momentosDe,
  mesaEn(caso, momento, segundo) {
    // Al calificar ya no hace falta la lámina: la hoja ocupa todo el ancho.
    if (momento >= momentosDe(caso).length) return null
    if (momento !== APLICACION || segundo === null) return LAMINA_3_QUIETA
    const { grupos, seRinde } = caso
    const grupo = grupos.findLast((uno) => uno.segundo <= segundo)
    if (!grupo) return LAMINA_3_QUIETA
    if (seRinde && segundo >= seRinde.segundo) return { ...LAMINA_3_QUIETA, aparte: seRinde.dice }
    return {
      criterio: grupo.criterio,
      animales: transcribirGrupo(grupo, segundo).animales,
      aparte: null,
      alPaso: true,
    }
  },
  // Se ensaya a clasificar, no a escribir deprisa: los nombres los pone la aplicación.
  transcribir: (hoja, { grupos }, momento, segundo) =>
    momento === APLICACION
      ? {
          ...hoja,
          grupos: grupos
            .filter((grupo) => grupo.segundo <= segundo)
            .map((grupo, i) => transcribirGrupo(grupo, segundo, hoja.grupos[i])),
        }
      : hoja,
  totales: (_caso, hoja) => totalesDeSemanticas(hoja),
  cotejarHoja(cotejo, { grupos }, hoja) {
    hoja.grupos.forEach((anotado, i) => cotejarGrupo(cotejo, grupos[i]!, anotado, i + 1, grupos))
  },
  consignas: () => [
    { cuando: 'Con la lámina 3 en la mesa', cita: 'semanticas.consigna' },
    { cuando: 'Si queda tiempo y no genera más', cita: 'semanticas.pregunta' },
  ],
}
