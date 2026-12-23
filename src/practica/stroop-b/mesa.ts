import { NO_LO_INDICA } from '../guion'
import { DEL_MATERIAL, type Mesa } from '../mesa'

export const MESA_DE_STROOP_B: Mesa = {
  regla: 'stroop-b.material',
  objetos: [
    { nombre: 'Protocolo', va: true, porque: DEL_MATERIAL },
    {
      nombre: 'Lámina 4',
      va: false,
      porque: 'Es la de la forma A: sus palabras subrayadas darían otra señal.',
    },
    { nombre: 'Lámina 5', va: true, porque: DEL_MATERIAL },
    {
      nombre: 'Hoja y lápiz para la persona',
      va: false,
      porque: 'Contesta en voz alta: no escribe nada.',
    },
    { nombre: 'Lápiz', va: true, porque: `${DEL_MATERIAL} Es para el evaluador.` },
    { nombre: 'Cronómetro', va: true, porque: DEL_MATERIAL },
  ],
  lugar: {
    regla: 'stroop-b.indicar',
    pregunta: 'Vas a señalar catorce columnas mientras anotas. ¿Dice el manual con qué se señala?',
    opciones: [
      {
        texto: 'Sí: con el dedo',
        correcta: true,
        porque: 'Lo dice la consigna, «con mi dedo», y lo repite el Registro.',
      },
      {
        texto: 'Sí: con la punta del lápiz',
        porque: 'Dice con el dedo. El lápiz lo necesitas para anotar, y podría marcar la lámina.',
      },
      { texto: NO_LO_INDICA, porque: 'Sí lo dice: está en la propia consigna, «con mi dedo».' },
    ],
  },
  silencio: 'stroop-a.mesa',
}
