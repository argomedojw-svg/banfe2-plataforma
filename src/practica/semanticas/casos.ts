import { LAMINA_3, type TipoDeCategoria } from '../../motor'
import type { DatosDelCaso } from '../tipos'

const EN_LA_LAMINA: ReadonlySet<string> = new Set(LAMINA_3.flat())

export const estaEnLaLamina = (animal: string) => EN_LA_LAMINA.has(animal)

/** Una agrupación tal como la dice la persona. */
export interface GrupoDicho {
  criterio: string
  /** Cuándo dice el criterio. */
  segundo: number
  animales: readonly { nombre: string; segundo: number }[]
  /** `null`: no describe a los animales, y el manual no dice qué hacer con ella. */
  tipo: TipoDeCategoria | null
  /** Por qué es, o no es, de cada tipo. */
  lecturas: Readonly<Record<TipoDeCategoria, string>>
  /** Los que no entran en la categoría, cada uno con su motivo. */
  ajenos: Readonly<Record<string, string>>
  /** Lugar del grupo cuya categoría repite. */
  repite: number | null
  /** Lugar de otro que se le parece, sin que el manual diga si son el mismo. */
  seParece: number | null
}

export interface CasoDeSemanticas extends DatosDelCaso {
  grupos: readonly GrupoDicho[]
  /** Tras qué grupo se queda en silencio, y cuándo se le pregunta. */
  pausa: { tras: number; segundo: number }
  /** Lo que dice al darse por terminado antes de tiempo. `null` si sigue hasta el límite. */
  seRinde: { segundo: number; dice: string } | null
}

/** «8 Mamíferos: 10 caballo, 12 burro»: en qué segundo dice el criterio y cada animal. */
function leerGrupo(texto: string): Pick<GrupoDicho, 'criterio' | 'segundo' | 'animales'> {
  const leer = (trozo: string) => {
    const [, segundo, resto] = /^(\d+) (.+)$/.exec(trozo.trim()) ?? []
    if (!resto) throw new Error(`Falta el segundo en «${trozo}»`)
    return { segundo: Number(segundo), resto }
  }
  const [inicio = '', lista = ''] = texto.split(':')
  const { segundo, resto: criterio } = leer(inicio)
  const animales = lista.split(',').map((trozo) => {
    const { segundo: cuando, resto: nombre } = leer(trozo)
    return { nombre, segundo: cuando }
  })
  return { criterio, segundo, animales }
}

const agrupar = (
  texto: string,
  tipo: TipoDeCategoria | null,
  lecturas: GrupoDicho['lecturas'],
  extra: Partial<Pick<GrupoDicho, 'ajenos' | 'repite' | 'seParece'>> = {},
): GrupoDicho => {
  const grupo = { ...leerGrupo(texto), tipo, lecturas, ajenos: {}, repite: null, seParece: null, ...extra }
  for (const { nombre } of grupo.animales) {
    if (!estaEnLaLamina(nombre) && !Object.hasOwn(grupo.ajenos, nombre)) {
      throw new Error(`«${nombre}» no está en la lámina 3`)
    }
  }
  return grupo
}

const MAMIFEROS = {
  abstracta: '«Mamíferos» está entre los ejemplos de abstractas del manual: nombra una clase.',
  funcional: 'Funcional sería «dan de mamar a sus crías»: dice lo que hacen.',
  concreta: 'Que sean mamíferos no se ve en el dibujo: hay que saberlo.',
}

const EN_EL_MAR = {
  funcional: 'El manual pone «viven en…» entre sus ejemplos de funcionales.',
  abstracta: 'Abstracta sería «marinos»: nombra la clase. Esta describe dónde viven.',
  concreta: 'Dónde viven no es un rasgo físico: en el dibujo no hay mar.',
}

const GRANDES = {
  concreta: '«Son grandes» está entre los ejemplos de concretas del manual: es un rasgo físico.',
  funcional: 'El tamaño no es algo que hagan.',
  abstracta: 'No nombra una clase: describe cómo son.',
}

export const CASOS_DE_SEMANTICAS: readonly CasoDeSemanticas[] = [
  {
    id: 'julia',
    dificultad: 'Sin complicaciones',
    persona: {
      nombre: 'Julia',
      edad: 24,
      escolaridad: 14,
      nota: 'Salta de una idea a otra y dice el criterio antes que los animales.',
    },
    situaciones: [
      'Da categorías de los tres tipos',
      'Se queda en silencio cuando aún queda tiempo',
      'Dice que ya no se le ocurre nada más',
    ],
    grupos: [
      agrupar(
        '6 Mamíferos: 8 caballo, 10 burro, 12 león, 15 jirafa, 18 gato, 21 venado',
        'abstracta',
        MAMIFEROS,
      ),
      agrupar('28 Aves: 30 perico, 32 águila, 35 búho, 38 gallina, 41 pato', 'abstracta', {
        abstracta: 'Nombra una clase, igual que «mamíferos».',
        funcional: 'Funcional sería «vuelan», y ahí la gallina apenas cabe. Los une la clase.',
        concreta: 'Concreta sería «tienen plumas»: algo que se señala en el dibujo.',
      }),
      agrupar(
        '50 Viven en el mar: 52 tiburón, 54 pulpo, 57 ballena, 61 pez, 65 camarón',
        'funcional',
        EN_EL_MAR,
      ),
      agrupar('78 Reptiles: 80 cocodrilo, 83 víbora, 87 lagartija, 91 tortuga', 'abstracta', {
        abstracta: 'Es el nombre de una clase de animales, como «mamíferos».',
        funcional: 'Funcional sería «se arrastran»: dice lo que hacen.',
        concreta: 'Concreta sería «tienen escamas»: se ve en el dibujo.',
      }),
      agrupar(
        '104 Tienen cuatro patas: 106 caballo, 108 burro, 110 león, 113 jirafa, 117 cerdo',
        'concreta',
        {
          concreta: 'Está entre los ejemplos de concretas del manual: se puede señalar en el dibujo.',
          funcional: 'Tener patas no es hacer algo. Funcional sería «caminan».',
          abstracta: 'Abstracta sería «cuadrúpedos»: el nombre de la clase.',
        },
      ),
      agrupar(
        '158 Son peligrosos: 160 león, 163 cocodrilo, 166 tiburón, 170 víbora, 174 alacrán',
        'funcional',
        {
          funcional: 'Está entre los ejemplos de funcionales del manual: habla de lo que hacen.',
          concreta: 'El peligro no se ve en el dibujo. Concreta sería «tienen dientes».',
          abstracta: 'Abstracta sería «salvajes»: una clase, como «domésticos».',
        },
      ),
      agrupar('190 Vuelan: 192 águila, 194 perico, 197 búho, 202 mosca', 'funcional', {
        funcional: 'Dice lo que hacen: es una propiedad activa.',
        concreta: 'Concreta sería «tienen alas»: eso se ve. Volar es lo que hacen con ellas.',
        abstracta: 'Abstracta sería «aves», y la mosca quedaría fuera.',
      }),
      agrupar(
        '218 Son grandes: 220 ballena, 223 jirafa, 227 rinoceronte, 232 caballo',
        'concreta',
        GRANDES,
      ),
    ],
    pausa: { tras: 5, segundo: 146 },
    seRinde: { segundo: 246, dice: 'Creo que ya no se me ocurre nada más' },
  },
  {
    id: 'leo',
    dificultad: 'Errores típicos',
    persona: {
      nombre: 'Leo',
      edad: 7,
      escolaridad: null,
      nota: 'Segundo grado. Se entusiasma con los animales grandes y vuelve a ellos.',
    },
    situaciones: [
      'Repite una categoría con otros animales',
      'Forma un grupo de un solo animal',
      'Mete una lagartija entre los insectos',
    ],
    grupos: [
      agrupar('9 Son grandes: 13 jirafa, 18 rinoceronte, 26 caballo', 'concreta', GRANDES),
      agrupar('44 Viven en el agua: 48 pez, 55 pulpo', 'funcional', {
        funcional: 'Es el «viven en…» que el manual da como ejemplo de funcional.',
        abstracta: 'Abstracta sería «acuáticos»: el nombre de la clase.',
        concreta: 'Dónde viven no es un rasgo físico: en el dibujo no hay agua.',
      }),
      agrupar(
        '80 Insectos: 84 hormiga, 90 mosca, 99 lagartija',
        'abstracta',
        {
          abstracta: 'Nombra una clase de animales, como «mamíferos».',
          funcional: 'Funcional sería «pican»: dice lo que hacen.',
          concreta: 'Concreta sería «tienen seis patas»: se cuentan en el dibujo.',
        },
        { ajenos: { lagartija: 'No es un insecto. Es el mismo ejemplo que pone el manual.' } },
      ),
      agrupar('142 Tienen cuernos: 147 venado', 'concreta', {
        concreta: 'Es un rasgo físico: se ve en el dibujo.',
        funcional: 'Tener cuernos no es hacer algo. Funcional sería «embisten».',
        abstracta: 'No nombra una clase: describe cómo son.',
      }),
      agrupar('182 Son grandes: 188 burro, 195 ballena, 204 león', 'concreta', GRANDES, {
        repite: 0,
      }),
      agrupar('230 Muerden: 235 león, 241 cocodrilo, 250 tiburón', 'funcional', {
        funcional: 'Está entre los ejemplos de funcionales del manual.',
        concreta: 'Concreta sería «tienen dientes»: eso se ve. Morder es lo que hacen.',
        abstracta: 'Abstracta sería el nombre de una clase, como «salvajes».',
      }),
    ],
    pausa: { tras: 3, segundo: 130 },
    seRinde: { segundo: 263, dice: '¿Ya acabé?' },
  },
  {
    id: 'esteban',
    dificultad: 'Decisión difícil',
    persona: {
      nombre: 'Esteban',
      edad: 58,
      escolaridad: 12,
      nota: 'Conversa mientras responde. Sigue hablando hasta el último segundo.',
    },
    situaciones: [
      'Dice «viven en el mar» y, después, «marinos»',
      'Agrupa «los que me gustan»',
      'El promedio termina en 0.5 exacto',
    ],
    grupos: [
      agrupar(
        '8 Domésticos: 11 gato, 14 caballo, 17 burro, 20 vaca, 24 cerdo, 28 gallina, 32 pato',
        'abstracta',
        {
          abstracta: 'Está entre los ejemplos de abstractas del manual: nombra una clase.',
          funcional: 'Funcional sería «viven en las casas»: describe dónde viven.',
          concreta: 'Que sean domésticos no se ve en el dibujo: hay que saberlo.',
        },
        { ajenos: { vaca: 'No está en la lámina, y la consigna pide clasificar «las figuras que ve».' } },
      ),
      agrupar(
        '47 Viven en el mar: 50 tiburón, 54 ballena, 58 pulpo, 63 caballito de mar, 68 cangrejo',
        'funcional',
        EN_EL_MAR,
      ),
      agrupar(
        '82 Marinos: 85 tiburón, 88 ballena, 92 pulpo, 96 caballito de mar, 101 camarón, 106 pez',
        'abstracta',
        {
          abstracta: 'Está entre los ejemplos de abstractas del manual: nombra la clase.',
          funcional: 'Funcional era «viven en el mar». Ahora no describe: nombra.',
          concreta: 'No es un rasgo que se vea en el dibujo.',
        },
        { seParece: 1 },
      ),
      agrupar('124 Los que me gustan: 128 caballo, 133 venado, 139 jirafa', null, {
        concreta: 'No describe cómo son los animales, sino lo que siente quien clasifica.',
        funcional: 'No describe lo que hacen los animales.',
        abstracta: 'No nombra una clase de animales: solo la forman sus gustos.',
      }),
      agrupar(
        '178 Son rápidos: 181 caballo, 185 venado, 190 avestruz, 196 gato, 202 tiburón',
        'funcional',
        {
          funcional: 'Está entre los ejemplos de funcionales del manual.',
          concreta: 'En un dibujo quieto no se ve la rapidez.',
          abstracta: 'No nombra una clase: describe cómo se mueven.',
        },
      ),
      agrupar(
        '216 Mamíferos: 219 león, 223 jirafa, 227 venado, 231 caballo, 235 burro, 240 rinoceronte, 246 gato',
        'abstracta',
        MAMIFEROS,
      ),
      agrupar('262 Tienen pico: 265 pato, 269 gallina, 274 águila, 280 perico', 'concreta', {
        concreta: 'Es un rasgo físico: se señala en el dibujo.',
        funcional: 'Funcional sería «picotean»: lo que hacen con él.',
        abstracta: 'Abstracta sería «aves»: junta a los mismos por el nombre de la clase.',
      }),
      agrupar(
        '293 Ponen huevos: 297 gallina, 304 tortuga, 309 cocodrilo, 314 pato, 319 avestruz',
        'funcional',
        {
          funcional: 'Dice lo que hacen: es una propiedad activa.',
          concreta: 'No es un rasgo que se vea en el dibujo.',
          abstracta: 'Abstracta sería «ovíparos»: el nombre de la clase.',
        },
      ),
    ],
    pausa: { tras: 4, segundo: 166 },
    seRinde: null,
  },
]
