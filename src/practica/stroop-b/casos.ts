import { leerDesvios, type CasoDeStroop } from '../stroop/casos'

export const CASOS_DE_STROOP_B: readonly CasoDeStroop[] = [
  {
    id: 'sergio',
    forma: 'B',
    dificultad: 'Sin complicaciones',
    persona: {
      nombre: 'Sergio',
      edad: 29,
      escolaridad: 18,
      nota: 'Mantiene el ritmo aunque cambie la regla.',
    },
    situaciones: [
      'Hay que avisar «leer» o «color» antes de cada columna',
      'Lee mal una palabra en una columna de «leer»: no es error Stroop',
      'Pasa del minuto: hay que convertir a segundos',
    ],
    desvios: leerDesvios({ '3.5': 'rojo' }, { forma: 'B' }),
    ritmo: { palabra: 0.65, color: 1.05 },
  },
  {
    id: 'alma',
    forma: 'B',
    dificultad: 'Errores típicos',
    persona: {
      nombre: 'Alma',
      edad: 12,
      escolaridad: null,
      nota: 'Sexto grado. Se ríe cuando se equivoca.',
    },
    situaciones: [
      'Lee la palabra en una columna de «color»',
      'Dice «ro-negro» y se corrige: cuenta como error',
      'Errores de los dos tipos: Stroop y no Stroop',
    ],
    desvios: leerDesvios(
      { '2.2': 'verde', '5.2': 'negro', '10.3': 'café', '14.5': 'ro-negro' },
      { forma: 'B' },
    ),
    ritmo: { palabra: 0.85, color: 1.4 },
  },
  {
    id: 'rogelio',
    forma: 'B',
    dificultad: 'Decisión difícil',
    persona: {
      nombre: 'Rogelio',
      edad: 57,
      escolaridad: 10,
      nota: 'Muy seguro de sí. No nota cuando se equivoca.',
    },
    situaciones: [
      'Sigue leyendo en una columna donde se indicó «color»',
      'Seis errores Stroop seguidos: uno por palabra',
      'No se le interrumpe, y se avisa de la columna siguiente',
    ],
    desvios: leerDesvios({ '12.2': 'ver-negro' }, { forma: 'B', leidas: [8] }),
    ritmo: { palabra: 1.05, color: 1.9 },
  },
]
