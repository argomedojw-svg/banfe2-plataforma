import { leerTarea, type CasoDeSerie } from '../series/casos'

export const CASOS_DE_SUMA: readonly CasoDeSerie[] = [
  {
    id: 'hugo',
    dificultad: 'Sin complicaciones',
    persona: {
      nombre: 'Hugo',
      edad: 19,
      escolaridad: 13,
      nota: 'Descubre enseguida que las cifras se alternan: seis, uno, seis, uno.',
    },
    situaciones: [
      'Dice «uno» al comenzar: no se registra',
      'Suma sin errores hasta el 101',
      'Seguiría sumando: hay que decirle que pare',
    ],
    tareas: [
      leerTarea(
        'suma',
        '1 (1), 3 6, 5 11, 7 16, 9 21, 11 26, 13 31, 15 36, 17 41, 19 46, 21 51, 23 56, 25 61, 27 66, 29 71, 32 76, 34 81, 36 86, 38 91, 40 96, 43 101',
      ),
    ],
  },
  {
    id: 'renata',
    dificultad: 'Errores típicos',
    persona: {
      nombre: 'Renata',
      edad: 8,
      escolaridad: null,
      nota: 'Segundo grado. Aprieta los labios cuando hace cuentas.',
    },
    situaciones: [
      'Intenta contar con los dedos',
      'Se equivoca una vez y sigue sumando bien desde ahí',
      'Tiene 8 años: la edad mínima',
    ],
    tareas: [
      leerTarea(
        'suma',
        '6 6, 12 11, 19 16, 23 dedos, 27 21, 34 26, 41 31, 48 36, 55 41, 64 45, 71 50, 78 55, 85 60, 91 65, 98 70, 104 75, 111 80, 117 85, 124 90, 131 95, 138 100',
      ),
    ],
  },
  {
    id: 'aurelio',
    dificultad: 'Decisión difícil',
    persona: {
      nombre: 'Aurelio',
      edad: 62,
      escolaridad: 11,
      nota: 'Habla para sí mientras calcula.',
    },
    situaciones: [
      'Repite el último número en voz alta para no perderse',
      'Se salta un número: llega al 101 con 19 respuestas',
      'Pasa del minuto: 1:28 son 88 segundos',
    ],
    tareas: [
      leerTarea(
        'suma',
        '4 6, 8 11, 12 16, 16 21, 20 26, 25 36, 29 41, 32 =41, 34 46, 38 51, 42 56, 46 61, 50 66, 53 =66, 55 71, 59 76, 64 81, 68 86, 72 91, 77 96, 82 101, 88 106',
      ),
    ],
  },
]
