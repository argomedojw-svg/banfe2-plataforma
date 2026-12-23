import type { EnsayoVisoespacial, Figura, NivelVisoespacial } from '../../motor'
import { LAMINA_1 } from '../../motor'
import type { DatosDelCaso } from '../tipos'

export interface EnsayoAplicado extends EnsayoVisoespacial {
  ensayo: 1 | 2
  /** Lo que dice, aunque la consigna pide que no hable. */
  habla: string | null
  /** Figura que señala por error y corrige enseguida. */
  corrige: Figura | null
}

export interface CasoDeVisoespacial extends DatosDelCaso {
  ensayos: readonly EnsayoAplicado[]
}

/** «2.1 mano avión mesa»: nivel 2, ensayo 1. */
function leer(
  texto: string,
  { habla = null, corrige = null }: Partial<Pick<EnsayoAplicado, 'habla' | 'corrige'>> = {},
): EnsayoAplicado {
  const [clave = '', ...nombres] = texto.split(' ')
  const [nivel, ensayo] = clave.split('.').map(Number)
  const todas: readonly string[] = LAMINA_1.flat()
  const ajena = nombres.find((nombre) => !todas.includes(nombre))
  if (ajena !== undefined) throw new Error(`«${ajena}» no está en la lámina 1`)
  return {
    nivel: nivel as NivelVisoespacial,
    ensayo: ensayo as 1 | 2,
    senaladas: nombres as Figura[],
    habla,
    corrige,
  }
}

export const CASOS_DE_VISOESPACIAL: readonly CasoDeVisoespacial[] = [
  {
    id: 'paola',
    dificultad: 'Sin complicaciones',
    persona: {
      nombre: 'Paola',
      edad: 33,
      escolaridad: 17,
      nota: 'Sigue el dedo con atención y no se apura.',
    },
    situaciones: [
      'Acierta los cuatro niveles en el primer ensayo',
      'Se pasa de nivel sin dar el segundo ensayo',
      'La prueba termina porque ya no hay más niveles',
    ],
    ensayos: [
      leer('1.1 casa pantalón martillo cinturón'),
      leer('2.1 mano avión mesa calceta manzana'),
      leer('3.1 hormiga guitarra ardilla foco plátano hacha'),
      leer('4.1 foco pez pluma casa bicicleta cinturón calceta'),
    ],
  },
  {
    id: 'emilia',
    dificultad: 'Errores típicos',
    persona: {
      nombre: 'Emilia',
      edad: 9,
      escolaridad: null,
      nota: 'Cuarto grado. Empieza a señalar antes de que el evaluador retire la mano.',
    },
    situaciones: [
      'Falla el primer ensayo y acierta el segundo, dos veces',
      'Cambia figuras de lugar, señala una ajena y repite otra',
      'Falla los dos ensayos del nivel 3: se termina',
    ],
    ensayos: [
      leer('1.1 casa martillo pantalón cinturón'),
      leer('1.2 casa pantalón martillo cinturón'),
      leer('2.1 mano avión gato calceta manzana'),
      leer('2.2 mano avión mesa calceta manzana'),
      leer('3.1 hormiga guitarra foco ardilla foco hacha'),
      leer('3.2 hormiga guitarra ardilla foco manzana hacha'),
    ],
  },
  {
    id: 'gonzalo',
    dificultad: 'Decisión difícil',
    persona: {
      nombre: 'Gonzalo',
      edad: 63,
      escolaridad: 11,
      nota: 'Quiere hacerlo bien y busca confirmación en el evaluador.',
    },
    situaciones: [
      'Se salta una figura y las demás quedan un lugar antes',
      'Habla mientras señala',
      'Señala una figura y se corrige enseguida',
    ],
    ensayos: [
      leer('1.1 casa pantalón martillo cinturón'),
      leer('2.1 mano mesa calceta manzana'),
      leer('2.2 mano avión mesa calceta manzana', { habla: 'Después iba el avión, ¿verdad?' }),
      leer('3.1 hormiga guitarra foco ardilla foco plátano hacha', { corrige: 'foco' }),
      leer('3.2 hormiga guitarra ardilla plátano foco hacha'),
    ],
  },
]
