import type { Silencio } from '../tipos'

export const SILENCIOS_DE_METAMEMORIA = {
  'metamemoria.mesa': {
    situacion: 'Si la persona puede ver el protocolo mientras lees las palabras.',
    aqui: 'No: se coloca de tu lado, inclinado hacia ti.',
    nota: 'Las nueve palabras están impresas cinco veces en la hoja. Verlas aunque sea un momento convierte la prueba en otra, de lectura. Un tablero con pinza lo evita. Tampoco dejes a la vista las predicciones anteriores.',
  },
  'metamemoria.no-predice': {
    situacion: 'Qué hacer si no da un número o da dos: «las que pueda», «cinco o seis».',
    aqui: 'Se le pide un solo número: «Dígame un número. ¿Cuántas cree?».',
    nota: 'Sin un número no hay error que calcular. No se lo propongas tú ni elijas el punto medio: la predicción dejaría de ser suya. Si cambia de idea antes de que empieces a leer, vale la última que dijo.',
  },
  'metamemoria.mas-de-nueve': {
    situacion: 'Qué hacer si predice más de nueve palabras.',
    aqui: 'Se le recuerda que la lista tiene nueve y se vuelve a preguntar.',
    nota: 'Puede que no retuviera el dato: la consigna lo dice una sola vez. Anota las dos respuestas. Una predicción de doce, después de haberlo recordado, ya es una observación importante por sí misma.',
  },
  'metamemoria.ritmo': {
    situacion: 'A qué velocidad se lee: el manual solo dice «continua y pausada».',
    aqui: 'Una palabra cada segundo y medio, con el mismo tono en todas.',
    nota: 'La cifra es una elección de esta aplicación, no del manual. Lo que importa es no cambiarla entre un ensayo y otro ni entre personas. No subas la voz en las palabras que falló.',
  },
  'metamemoria.avisar-error': {
    situacion: 'Si al decirle el total se le avisa de que dijo palabras que no eran o que repitió.',
    aqui: 'Solo se dice cuántas recordó bien.',
    nota: 'El manual pide mencionar el total, nada más. Decirle cuál sobraba le daría una pista para el ensayo siguiente y cambiaría su próxima predicción. Si pregunta, vuelve al total.',
  },
  'metamemoria.termina': {
    situacion: 'Cuándo se da por terminado un ensayo si la persona se queda callada.',
    aqui: 'Se pregunta una sola vez «¿alguna más?» y se cierra.',
    nota: 'No hay límite de tiempo, pero la pausa no puede ser eterna. Usa la misma pregunta y la misma espera en los cinco ensayos. Insistir más en uno infla su total y, con él, el error.',
  },
} as const satisfies Record<`metamemoria.${string}`, Silencio>
