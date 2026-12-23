import type { Silencio } from '../tipos'

export const SILENCIOS_DE_LABERINTOS = {
  'laberintos.mesa': {
    situacion: 'De qué lado se colocan los laberintos, el lápiz, el cronómetro y el protocolo.',
    aqui: 'La práctica de la mesa solo pregunta por el material.',
    nota: 'Prepara siempre la misma mesa: la hoja centrada frente a la persona, el lápiz junto a la mano con la que escribe y el cronómetro donde lo veas tú y ella no. Si la mesa cambia de una aplicación a otra, cambia también la tarea.',
  },
  'laberintos.frase-4-5': {
    situacion:
      'Qué decir al pasar a los laberintos 4 y 5: la frase de continuación nombra solo el 2 y el 3.',
    aqui: 'En las demostraciones se repite la misma frase.',
    nota: 'Repite la frase del 2 y del 3, señalando el inicio y la salida: es lo que menos altera la aplicación. No añadas «estos son más difíciles», porque puede cambiar cuánto se esfuerza.',
  },
  'laberintos.levanta': {
    situacion:
      'Qué hacer o anotar si la persona levanta el lápiz: la consigna pide que «trate» de no hacerlo y el protocolo no tiene casilla.',
    aqui: 'No se cuenta como error.',
    nota: 'Recuérdaselo una vez con las palabras de la consigna y escríbelo en observaciones. No lo sumes a otra casilla: los baremos no lo contaron, y tu total dejaría de ser comparable.',
  },
  'laberintos.medir': {
    situacion: 'Desde dónde se mide «la mitad del camino» sin salida.',
    aqui:
      'Se mide por el centro del pasillo, desde su entrada hasta el fondo. Es una lectura derivada.',
    nota: 'Decide dónde está la mitad de cada camino sin salida antes de aplicar, con los laberintos delante. Con el reloj en marcha no da tiempo a medir, y el criterio cambiaría de uno a otro.',
  },
  'laberintos.medio': {
    situacion: 'Hacia dónde redondear un promedio que termina en 0.5 exacto.',
    aqui: 'Se te pregunta y se guarda tu decisión.',
    nota: 'Elige un criterio antes de calificar, úsalo siempre y déjalo escrito. Lo que no conviene es mirar primero qué código sale con cada uno: eso es calificar al revés.',
  },
  'laberintos.ninguno': {
    situacion: 'Qué puntuación corresponde si no resuelve ningún laberinto.',
    aqui: 'No se calcula ninguna: cero errores sería la mejor puntuación posible.',
    nota: 'Trátala como una prueba sin puntuación y cuenta en el informe qué pasó. «No resolvió ninguno en el tiempo dado» informa; un 0 en errores diría lo contrario de lo que viste.',
  },
} as const satisfies Record<`laberintos.${string}`, Silencio>
