import { barajar, elegir, entre, suerte } from '../../azar'
import { GRUPOS_POR_HOJA, type Animal } from '../../motor'
import { CASOS_DE_SEMANTICAS, type CasoDeSemanticas, type GrupoDicho } from '../semanticas/casos'
import type { Hecho } from './laminas'
import { acotar, apuntar, type Quien } from './quien'

/**
 * Los criterios son los de los tres ejemplos, con las mismas razones sobre su tipo. Aquí están los
 * animales de la lámina que caben en cada uno sin discusión.
 */
const CABEN: Readonly<Record<string, readonly Animal[]>> = {
  Mamíferos: ['burro', 'caballo', 'cerdo', 'león', 'ballena', 'jirafa', 'gato', 'rinoceronte', 'venado'],
  Aves: ['avestruz', 'perico', 'búho', 'pato', 'águila', 'gallina'],
  Reptiles: ['lagartija', 'tortuga', 'víbora', 'cocodrilo'],
  Insectos: ['hormiga', 'mosca'],
  Domésticos: ['burro', 'caballo', 'cerdo', 'pato', 'gato', 'gallina'],
  Marinos: ['cangrejo', 'pez', 'ballena', 'caballito de mar', 'tiburón', 'pulpo', 'camarón'],
  'Viven en el mar': ['cangrejo', 'pez', 'ballena', 'caballito de mar', 'tiburón', 'pulpo', 'camarón'],
  'Son peligrosos': ['león', 'víbora', 'cocodrilo', 'tiburón', 'alacrán'],
  Vuelan: ['perico', 'mosca', 'búho', 'pato', 'águila'],
  Muerden: ['león', 'víbora', 'cocodrilo', 'tiburón'],
  'Son rápidos': ['avestruz', 'caballo', 'venado', 'león', 'tiburón'],
  'Ponen huevos': ['avestruz', 'perico', 'tortuga', 'pato', 'cocodrilo', 'águila', 'gallina'],
  'Tienen cuatro patas': ['burro', 'caballo', 'cerdo', 'león', 'jirafa', 'gato', 'rinoceronte', 'venado'],
  'Son grandes': ['caballo', 'ballena', 'jirafa', 'rinoceronte', 'venado', 'cocodrilo'],
  'Tienen cuernos': ['rinoceronte', 'venado'],
  'Tienen pico': ['avestruz', 'perico', 'búho', 'pato', 'águila', 'gallina'],
}

/** Los que se cuelan sin corresponder, con su motivo. */
const SE_CUELAN: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  Insectos: {
    lagartija: 'No es un insecto. Es el mismo ejemplo que pone el manual.',
    araña: 'Tiene ocho patas: es un arácnido, no un insecto.',
  },
  Mamíferos: { tiburón: 'Es un pez: no amamanta a sus crías.' },
  Vuelan: { avestruz: 'Es un ave, pero no vuela.' },
}

/** Describen y nombran lo mismo: el manual no dice si son una categoría o dos. */
const CASI_IGUALES = ['Marinos', 'Viven en el mar']

const BANCO = Object.keys(CABEN).map((criterio) => {
  const escrito = CASOS_DE_SEMANTICAS.flatMap(({ grupos }) => grupos).find(
    (uno) => uno.criterio === criterio,
  )
  if (!escrito) throw new Error(`«${criterio}» no está en los ejemplos`)
  return { criterio, tipo: escrito.tipo, lecturas: escrito.lecturas }
})

const SE_RINDE = ['Creo que ya no se me ocurre nada más', '¿Ya acabé?', 'Ya son todos'] as const

const SEGUNDOS_POR_ANIMAL = 3
const CALLA_ANTES_DE_LA_PREGUNTA = 20
const ULTIMA_IDEA = 270

export function semanticas(quien: Quien): Hecho<CasoDeSemanticas> {
  const { azar, grupo, nivel } = quien
  const cuantas = acotar(apuntar(quien, 'semantica_total_categorias', 'DL'), 2, 9)
  const promedio = apuntar(quien, 'semantica_promedio_animales', 'DL')
  const abstractas = acotar(
    grupo.tablaA.semantica_abstractas ? apuntar(quien, 'semantica_abstractas', 'PFA') : entre(azar, 0, 1),
    0,
    Math.min(5, cuantas),
  )
  const sinUno = elegir(azar, CASI_IGUALES)
  const banco = barajar(BANCO.filter(({ criterio }) => criterio !== sinUno), azar)
  const deUnTipo = (abstracta: boolean) =>
    banco.filter(({ tipo }) => (tipo === 'abstracta') === abstracta)
  const elegidos = barajar(
    [...deUnTipo(true).slice(0, abstractas), ...deUnTipo(false).slice(0, cuantas - abstractas)],
    azar,
  )

  type SinTiempo = Omit<GrupoDicho, 'segundo' | 'animales'> & { animales: string[] }
  const dichos = elegidos.map((uno): SinTiempo => {
    const caben = barajar(CABEN[uno.criterio]!, azar)
    const animales: string[] = caben.slice(0, acotar(promedio + entre(azar, -1, 1), 2, caben.length))
    const colados = Object.entries(SE_CUELAN[uno.criterio] ?? {})
    const ajeno = colados.length > 0 && suerte(azar, 0.35) ? elegir(azar, colados) : null
    if (ajeno) animales.push(ajeno[0])
    return {
      ...uno,
      animales,
      ajenos: ajeno ? { [ajeno[0]]: ajeno[1] } : {},
      repite: null,
      seParece: null,
    }
  })

  // Vuelve a una idea ya dicha con otros animales. Tiene que quedar alguno sin decir.
  const deVuelta = dichos.findIndex(
    ({ criterio, animales }) => CABEN[criterio]!.filter((uno) => !animales.includes(uno)).length > 1,
  )
  if (deVuelta >= 0 && suerte(azar, 0.35 - 0.1 * nivel.DL)) {
    const { criterio, tipo, lecturas, animales } = dichos[deVuelta]!
    const otros = CABEN[criterio]!.filter((uno) => !animales.includes(uno))
    dichos.push({
      criterio,
      tipo,
      lecturas,
      animales: barajar(otros, azar).slice(0, 3),
      ajenos: {},
      repite: deVuelta,
      seParece: null,
    })
  }
  // Y una categoría que se queda en un solo animal.
  const suelta = banco.find(({ criterio }) => dichos.every((uno) => uno.criterio !== criterio))
  if (suelta && dichos.length < GRUPOS_POR_HOJA && suerte(azar, 0.35 - 0.1 * nivel.DL)) {
    const animales = [elegir(azar, CABEN[suelta.criterio]!)]
    dichos.push({ ...suelta, animales, ajenos: {}, repite: null, seParece: null })
  }

  // Primero cuánto duraría cada cosa, y luego se ajusta todo para que quepa en los cinco minutos.
  const tras = entre(azar, 1, Math.max(1, dichos.length - 1))
  const piensa = dichos.map(() => 6 + 12 * azar())
  const habla = dichos.map(({ animales }) => 2 + animales.length * SEGUNDOS_POR_ANIMAL)
  const total = [...piensa, ...habla].reduce((suma, uno) => suma + uno, 0)
  const cabe = Math.min(1, (ULTIMA_IDEA - 2 * CALLA_ANTES_DE_LA_PREGUNTA) / total)
  let ahora = 0
  let pausa = { tras, segundo: 0 }
  const grupos = dichos.map(({ animales, ...resto }, i): GrupoDicho => {
    ahora += piensa[i]! * cabe
    const segundo = Math.max(1, Math.round(ahora))
    const paso = (habla[i]! * cabe) / (animales.length + 1)
    const conTiempo = animales.map((nombre, j) => ({
      nombre,
      segundo: Math.round(ahora + (j + 1) * paso),
    }))
    ahora += habla[i]! * cabe
    if (i + 1 === tras) {
      pausa = { tras, segundo: Math.round(ahora + CALLA_ANTES_DE_LA_PREGUNTA) }
      ahora += 2 * CALLA_ANTES_DE_LA_PREGUNTA
    }
    return { ...resto, segundo, animales: conTiempo }
  })
  return {
    grupos,
    pausa,
    seRinde: { segundo: Math.round(ahora) + 12, dice: elegir(azar, SE_RINDE) },
  }
}
