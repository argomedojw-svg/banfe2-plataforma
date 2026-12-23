import {
  calificarEnsayoVisoespacial,
  SECUENCIAS_VISOESPACIALES,
  type FiguraSenalada,
} from '../../motor'
import { conMayuscula, contar, enumerar } from '../../ui/textos'
import { contarTotales, pasarAlResumen } from '../cierre'
import { puntuacionesDe, type FilaDeResumen } from '../codigos'
import { anotarEnsayo, claveDe, HOJA_SIN_ENSAYOS, type HojaDeEnsayos } from '../ensayos'
import { conArticulo, enumerarFiguras, LAMINA_QUIETA, type MesaDeLamina1 } from '../figuras'
import {
  abrirGuion,
  CALLA,
  conTusPalabras,
  literal,
  no,
  NO_LO_INDICA,
  pedirCifra,
  preguntar,
  si,
  type Escena,
} from '../guion'
import type { Decision, Dicho, Paso, Razon } from '../tipos'
import { totalesDeVisoespacial } from './calificacion'
import type { CasoDeVisoespacial, EnsayoAplicado } from './casos'

export const RESUMEN_DE_VISOESPACIAL: readonly FilaDeResumen[] = [
  { variable: 'visoespacial_secuencia_maxima', rotulo: 'Secuencia máxima', clave: 'maxima' },
  { variable: 'visoespacial_perseveraciones', rotulo: 'Perseveraciones', clave: 'perseveraciones' },
  { variable: 'visoespacial_errores_orden', rotulo: 'Errores de orden', clave: 'orden' },
]

const calificar = ({ nivel, senaladas }: EnsayoAplicado) =>
  calificarEnsayoVisoespacial(SECUENCIAS_VISOESPACIALES[nivel], senaladas)

export function acerto({ nivel, senaladas }: EnsayoAplicado): boolean {
  const secuencia = SECUENCIAS_VISOESPACIALES[nivel]
  return senaladas.length === secuencia.length && secuencia.every((una, i) => una === senaladas[i])
}

const decidirConsigna = (): Decision =>
  preguntar(
    'visoespacial.consigna',
    'La lámina 1 está sobre la mesa. ¿Qué dices?',
    si(
      '«Voy a señalar con mi dedo algunas figuras en un orden preciso. Cuando termine, usted deberá señalar las figuras en el mismo orden que yo las señalé; no debe hablar en ningún momento. ¿Listo? Comience.»',
      'Es la consigna del manual: mismo orden, después de que termines y sin hablar.',
    ),
    no(
      '«Voy a señalar unas figuras. Después señálelas usted en el mismo orden. Si le ayuda, puede nombrarlas.»',
      'Le permite nombrarlas, y la consigna dice lo contrario: no debe hablar en ningún momento.',
    ),
    no(
      '«Voy a señalar unas figuras. Señálelas a la vez que yo, en el mismo orden.»',
      'Señala después, cuando terminas. Si lo hiciera a la vez, no tendría nada que recordar.',
    ),
  )

/** Lo que se decide después de un ensayo: repetir, avanzar o terminar. */
export function decidirQueSigue(hecho: EnsayoAplicado): Decision {
  const { nivel, ensayo } = hecho
  const repetir = 'Dar el segundo ensayo de este nivel'
  const avanzar = nivel === 4 ? 'Repetir el nivel 4 para confirmar' : `Pasar al nivel ${nivel + 1}`
  const terminar = 'Terminar la prueba'
  if (acerto(hecho)) {
    if (nivel === 4) {
      return preguntar(
        'visoespacial.maxima',
        'Reprodujo bien el nivel 4. ¿Qué haces ahora?',
        si(terminar, 'El nivel 4 es el último: ya tiene la secuencia máxima posible.'),
        no(avanzar, 'Con un ensayo correcto basta. El segundo es solo para quien falla.', 'visoespacial.segundo-ensayo'),
        no('Probar con una secuencia de ocho figuras', 'Las listas del protocolo llegan a siete. Inventar otra no tiene baremo.'),
      )
    }
    return preguntar(
      'visoespacial.segundo-ensayo',
      `Reprodujo bien el nivel ${nivel}. ¿Qué haces ahora?`,
      si(avanzar, 'Si la secuencia es correcta, se pasa directamente al siguiente nivel.'),
      no(repetir, 'El segundo ensayo se aplica únicamente si hubo alguna falla en el primero.'),
      no(terminar, 'Solo se termina tras dos ensayos fallidos en un mismo nivel.', 'visoespacial.termina'),
    )
  }
  if (ensayo === 1) {
    return preguntar(
      'visoespacial.segundo-ensayo',
      `Falló el primer ensayo del nivel ${nivel}. ¿Qué haces ahora?`,
      si(repetir, 'Cualquier falla en el primer ensayo da derecho al segundo, con la misma secuencia.'),
      no(avanzar, 'Todavía le queda un ensayo en este nivel.'),
      no(terminar, 'Se termina si falla los dos ensayos. Lleva uno.', 'visoespacial.termina'),
    )
  }
  return preguntar(
    'visoespacial.termina',
    `Falló también el segundo ensayo del nivel ${nivel}. ¿Qué haces ahora?`,
    si(terminar, 'Con los dos ensayos fallidos, se termina la prueba.'),
    no('Dar un tercer ensayo', 'Son dos por nivel.'),
    no(avanzar, 'Con más figuras sería aún más difícil, y el manual manda terminar.'),
  )
}

export const decidirSiHabla = (dice: string): Decision =>
  preguntar(
    'visoespacial.consigna',
    `Mientras señala, pregunta: «${dice}» ¿Qué haces?`,
    si(
      'Recordarle que no debe hablar, sin responder',
      'Es una condición de la consigna. Contestar sería decirle si iba bien.',
    ),
    no('Decirle que sí, para que siga tranquilo', 'Le confirmas la secuencia: eso es ayudarle a responder.'),
    no('Anotar el ensayo como fallido', 'Hablar no es un error de la lista: se califican las figuras que señala.'),
  )

/** «3 y 4»: los lugares en que se señaló una figura. */
const lugaresDe = (senaladas: readonly string[], figura: string) =>
  senaladas.flatMap((una, i) => (una === figura ? [i + 1] : []))

function explicarErrores(
  figuras: readonly FiguraSenalada[],
  { nivel, senaladas, corrige }: EnsayoAplicado,
): { razones: Razon[]; decisiones: Decision[] } {
  const secuencia = SECUENCIAS_VISOESPACIALES[nivel]
  const de = (tipo: FiguraSenalada['tipo']) => figuras.filter((una) => una.tipo === tipo)
  const [desordenadas, ajenas, repetidas] = [de('orden'), de('sustitución'), de('perseveración')]
  const saltadas = secuencia.filter((figura) => !senaladas.includes(figura))
  const razones: Razon[] = []
  const decisiones: Decision[] = []

  if (corrige) {
    razones.push({
      texto: 'Se corrigió, pero la primera figura ya la había señalado. Aquí se anotan las dos.',
      silencio: 'visoespacial.corrige',
    })
    decisiones.push(
      preguntar(
        'visoespacial.registro',
        `Señaló ${conArticulo(corrige)} antes de tiempo y enseguida se corrigió. ¿Dice el manual si se borra?`,
        si(NO_LO_INDICA, 'Pide anotar «el orden preciso» en que señaló, y no menciona las correcciones.'),
        no('Sí: vale la figura corregida', 'No hay ninguna regla que lo diga en esta subprueba.'),
        no('Sí: anula el ensayo entero', 'Tampoco. Un ensayo falla por sus errores, no se anula.'),
      ),
    )
  }
  if (desordenadas.length > 0) {
    // Sin nada ajeno ni repetido, lo que descoloca a las demás es la figura que falta.
    const porSalto = saltadas.length > 0 && ajenas.length === 0 && repetidas.length === 0
    razones.push(
      porSalto
        ? {
            texto: `Se saltó ${enumerarFiguras(saltadas)}, y ${contar(desordenadas.length, 'figura quedó', 'figuras quedaron')} un lugar antes de lo impreso.`,
            silencio: 'visoespacial.omitida',
          }
        : {
            texto: `${conMayuscula(enumerar(desordenadas.map(({ figura }) => `${conArticulo(figura)} (${lugaresDe(senaladas, figura)[0]}, era ${secuencia.indexOf(figura) + 1})`)))}: su número no es el impreso.`,
            regla: 'visoespacial.orden',
          },
    )
    decisiones.push(
      pedirCifra(
        'visoespacial.orden',
        porSalto
          ? `Se saltó ${enumerarFiguras(saltadas)}. Comparando cada número con el impreso, ¿cuántos errores de orden hay?`
          : 'Compara cada número con el impreso. ¿Cuántos errores de orden hay en este ensayo?',
        desordenadas.length,
        `${conMayuscula(enumerar(desordenadas.map(({ figura }) => conArticulo(figura))))}: ${desordenadas.length} con un número distinto del impreso.`,
        [
          { valor: 1, porque: 'Se cuenta cada figura fuera de su lugar, no cada cambio.' },
          { valor: 0, porque: 'Mira los números: alguno no coincide con el impreso delante de la figura.' },
          {
            valor: desordenadas.length + ajenas.length + repetidas.length,
            porque: 'Las sustituciones y las repeticiones tienen su propia casilla.',
          },
        ],
      ),
    )
  }
  if (saltadas.length > 0 && repetidas.length > 0) {
    razones.push({
      texto: `Además olvidó ${enumerarFiguras(saltadas)}. El protocolo no tiene casilla para eso.`,
      nota: true,
    })
  }
  for (const { figura } of ajenas) {
    const texto = `${conMayuscula(conArticulo(figura))} no está en esta secuencia: es una sustitución.`
    razones.push({ texto, regla: 'visoespacial.sustitucion' })
    decisiones.push(
      preguntar(
        'visoespacial.sustitucion',
        `Señaló ${conArticulo(figura)}. ¿Qué tipo de error es?`,
        si('Sustitución', texto),
        no('Error de orden', 'Ese es para figuras de la secuencia señaladas en otro lugar.', 'visoespacial.orden'),
        no(
          'Perseveración',
          'Esa figura aparece una sola vez en este ensayo.',
          'visoespacial.perseveracion',
        ),
      ),
    )
  }
  for (const { figura } of repetidas) {
    const texto = `Señaló dos veces ${conArticulo(figura)} en el mismo ensayo: la segunda es una perseveración.`
    razones.push({ texto, regla: 'visoespacial.perseveracion' })
    if (corrige) continue
    decisiones.push(
      preguntar(
        'visoespacial.perseveracion',
        `Señaló ${conArticulo(figura)} en los lugares ${enumerar(lugaresDe(senaladas, figura).map(String))}. ¿Cómo cuenta la segunda vez?`,
        si('Como perseveración', texto),
        no('Como otro error de orden', 'La segunda vez ya no es un error de orden: es una repetición.', 'visoespacial.orden'),
        no('No cuenta: ya está anotada', 'Lleva los dos números, y repetirla es un error aparte.', 'visoespacial.registro'),
      ),
    )
  }
  return { razones, decisiones }
}

const alEmpezarEnsayo = (hecho: EnsayoAplicado, anterior: EnsayoAplicado | undefined): Dicho => {
  if (!anterior) return CALLA
  return conTusPalabras(hecho.ensayo === 2 ? 'Lo hago otra vez.' : 'Ahora otras figuras.')
}

export function guionDeVisoespacial({
  persona,
  ensayos,
}: CasoDeVisoespacial): Paso<Escena<MesaDeLamina1, HojaDeEnsayos>>[] {
  const guion = abrirGuion({ mesa: LAMINA_QUIETA, hoja: HOJA_SIN_ENSAYOS, segundo: null })
  guion.paso({
    donde: 'Antes de empezar',
    titulo: 'La consigna',
    dice: literal('visoespacial.consigna'),
    hace: 'Asiente y mira la lámina.',
    razones: [
      { texto: 'Se dice completa, con «no debe hablar».', regla: 'visoespacial.consigna' },
      {
        texto: 'La lámina es la 1. El manual escribe «lámina 3» en las instrucciones, pero sus figuras no son las de las listas.',
        regla: 'visoespacial.material',
      },
    ],
    empieza: 'evaluador',
    decision: decidirConsigna(),
  })

  ensayos.forEach((hecho, i) => {
    const { nivel, ensayo, senaladas, habla } = hecho
    const secuencia = SECUENCIAS_VISOESPACIALES[nivel]
    const donde = `Nivel ${nivel}, ensayo ${ensayo}`
    const anterior = ensayos[i - 1]
    guion.poner({
      mesa: { ...LAMINA_QUIETA, camino: secuencia, de: 'evaluador' },
      hoja: { ...guion.escena().hoja, abierto: claveDe(nivel, ensayo) },
    })
    guion.paso({
      donde,
      titulo: `Señala ${secuencia.length} figuras`,
      dice: alEmpezarEnsayo(hecho, anterior),
      hace: 'Sigue el dedo del evaluador, sin hablar.',
      razones: [
        i === 0
          ? {
              texto: `Señala ${enumerarFiguras(secuencia)}, con el mismo tiempo en cada una.`,
              silencio: 'visoespacial.ritmo',
            }
          : ensayo === 2
            ? {
                texto: 'Falló el primero: se repite la misma secuencia.',
                regla: 'visoespacial.segundo-ensayo',
              }
            : {
                texto: 'Acertó: se pasa directamente al nivel siguiente, con una figura más.',
                regla: 'visoespacial.segundo-ensayo',
              },
        ...(i === 1
          ? [
              {
                texto: 'Qué decir entre un ensayo y otro, sin comentar cómo le fue.',
                silencio: 'visoespacial.segunda-vez',
              } as const,
            ]
          : []),
      ],
      empieza: 'evaluador',
      ...(anterior && { decision: decidirQueSigue(anterior) }),
    })

    const figuras = calificar(hecho)
    const { razones, decisiones } = explicarErrores(figuras, hecho)
    const bien = acerto(hecho)
    guion.poner({
      mesa: { ...LAMINA_QUIETA, camino: senaladas, voz: habla },
      hoja: anotarEnsayo(guion.escena().hoja, claveDe(nivel, ensayo), senaladas),
    })
    const anotar: Decision[] =
      i === 0
        ? [
            preguntar(
              'visoespacial.registro',
              `Señaló ${enumerarFiguras(senaladas)}. ¿Qué anotas?`,
              si(
                'En cada fila, el lugar en que señaló esa figura',
                'Se anota con un número el orden preciso, en la columna de ese ensayo.',
              ),
              no('Una marca de visto en el nivel', 'Con una marca no podrías contar los errores de orden.'),
              no('Los segundos que tardó', 'En esta subprueba no se toma el tiempo.'),
            ),
          ]
        : []
    guion.paso({
      donde,
      titulo: bien ? 'Lo reproduce sin fallos' : 'No coincide con la secuencia',
      dice: habla ? conTusPalabras('Recuerde: no debe hablar en ningún momento.') : CALLA,
      hace: `Señala ${enumerarFiguras(senaladas)}.${habla ? ` Mientras lo hace, pregunta: «${habla}»` : ''}`,
      anota: `${enumerar(senaladas.map((_, lugar) => String(lugar + 1)))}, junto a esas figuras.`,
      razones: [
        ...(habla
          ? [{ texto: 'Se le recuerda la condición, sin contestar.', regla: 'visoespacial.consigna' } as const]
          : []),
        ...(bien
          ? [{ texto: 'Cada número coincide con el impreso.', regla: 'visoespacial.registro' } as const]
          : razones),
      ],
      decision: [...anotar, ...(habla ? [decidirSiHabla(habla)] : []), ...decisiones],
    })
  })

  const ultimo = ensayos.at(-1)!
  guion.poner({ mesa: null, hoja: { ...guion.escena().hoja, abierto: null } })
  guion.paso({
    donde: 'Final',
    titulo: acerto(ultimo) ? 'No hay más niveles' : 'Dos fallos en el mismo nivel',
    dice: conTusPalabras('Hemos terminado con esta lámina. Gracias.'),
    anota: 'Nada más: quedan en blanco los ensayos que no se aplicaron.',
    razones: [
      acerto(ultimo)
        ? { texto: 'El nivel máximo posible es el cuatro.', regla: 'visoespacial.maxima' }
        : { texto: 'Falló los dos ensayos: se termina la prueba.', regla: 'visoespacial.termina' },
    ],
    empieza: 'evaluador',
    decision: decidirQueSigue(ultimo),
  })

  contarTotales(guion, totalesDeVisoespacial(guion.escena().hoja))
  pasarAlResumen(
    guion,
    persona,
    puntuacionesDe(persona, RESUMEN_DE_VISOESPACIAL, guion.escena().hoja.totales),
  )
  return guion.pasos
}
