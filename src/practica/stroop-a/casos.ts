import { leerDesvios, type CasoDeStroop } from '../stroop/casos'

export const CASOS_DE_STROOP_A: readonly CasoDeStroop[] = [
  {
    id: 'natalia',
    forma: 'A',
    dificultad: 'Sin complicaciones',
    persona: {
      nombre: 'Natalia',
      edad: 35,
      escolaridad: 16,
      nota: 'Lee deprisa y con voz clara.',
    },
    situaciones: [
      'Lee una palabra subrayada: un error Stroop',
      'El protocolo trae la respuesta correcta, no lo que está escrito',
      'Pasa del minuto: hay que convertir a segundos',
    ],
    desvios: leerDesvios({ '10.1': 'rojo' }, { forma: 'A' }),
    ritmo: { palabra: 0.75, color: 1.35 },
  },
  {
    id: 'ivan',
    forma: 'A',
    dificultad: 'Errores típicos',
    persona: {
      nombre: 'Iván',
      edad: 8,
      escolaridad: null,
      nota: 'Segundo grado. Sigue las palabras con el dedo.',
    },
    situaciones: [
      'Dice «ver-café» y se corrige: cuenta como error',
      'Dice el color de una palabra que solo había que leer',
      'Errores de los dos tipos: Stroop y no Stroop',
    ],
    desvios: leerDesvios(
      {
        '1.3': 'verde',
        '2.3': 'café',
        '4.1': 'ver-café',
        '9.5': 'ro-verde',
        '12.1': 'rosa',
        '12.5': 'az-verde',
      },
      { forma: 'A' },
    ),
    ritmo: { palabra: 1.6, color: 2.7 },
  },
  {
    id: 'carmen',
    forma: 'A',
    dificultad: 'Decisión difícil',
    persona: {
      nombre: 'Carmen',
      edad: 69,
      escolaridad: 13,
      nota: 'Lee con lentes y se toma su tiempo.',
    },
    situaciones: [
      'Dice un tercer color: ni la palabra ni la tinta',
      'Se salta una columna entera',
      'Dice «marrón» por café',
    ],
    desvios: leerDesvios(
      { '4.1': 'marrón', '8.3': 'verde', '11': null, '14.1': 'café-rosa' },
      { forma: 'A' },
    ),
    ritmo: { palabra: 1.4, color: 2.5 },
  },
]
