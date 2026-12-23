import type { Silencio } from '../tipos'

export const SILENCIOS_DE_SENALAMIENTO = {
  'senalamiento.mesa': {
    situacion: 'De qué lado van el cronómetro y el protocolo, y a qué distancia la lámina.',
    aqui: 'La práctica de la mesa solo pregunta por el material.',
    nota: 'Centra la lámina frente a la persona, a la distancia de su brazo, y siéntate donde veas su dedo sin girarte. El protocolo, fuera de su vista: ahí van quedando escritos los números que ella intenta recordar.',
  },
  'senalamiento.comienza': {
    situacion:
      'Cuándo poner en marcha el cronómetro: esta consigna no termina en «Comience» y después hay que pedir que la repita.',
    aqui: 'Se pone en marcha al decirle que puede empezar, después de que la repita.',
    nota: 'Elige una señal clara y usa siempre la misma, por ejemplo «Puede empezar». Si midieras desde la consigna, sumarías el tiempo que tarda en repetirla, y quien necesita oírla dos veces saldría más lento sin serlo.',
  },
  'senalamiento.en-voz-alta': {
    situacion: 'Qué decir si nombra las figuras. El manual pide evitarlo, pero no da las palabras.',
    aqui: 'Se le pide que las señale sin decirlas, y el reloj sigue corriendo.',
    nota: 'Dilo una vez, corto y sin regañar: «Señálelas sin decir el nombre, por favor». Si vuelve a hacerlo, escríbelo en observaciones: nombrar es una estrategia, y conviene saber que la necesitó.',
  },
  'senalamiento.doce': {
    situacion:
      'Si el señalamiento 12, cuando es contiguo, ya puede ser acierto: el texto dice «a partir de 12 figuras señaladas» y el ejemplo, «más de 12 señalamientos».',
    aqui: 'Cuenta desde el 13. Es una lectura derivada, apoyada en el ejemplo.',
    nota: 'Lee la frase como una cuenta de lo que ya hizo: cuando hay 12 hechos, el siguiente ya puede ser contiguo. Lo importante es aplicar el mismo criterio a todas las personas y dejarlo escrito.',
  },
  'senalamiento.no-avisa': {
    situacion: 'Qué hacer si deja de señalar y no avisa que terminó.',
    aqui: 'Las personas de los ejemplos siempre avisan.',
    nota: 'Espera unos segundos y pregunta sin dar pistas: «¿Terminó?». Evita «¿seguro que son todas?», porque le dice que faltan. Anota el tiempo del último señalamiento o el de su respuesta, pero siempre el mismo.',
  },
  'senalamiento.suspendida': {
    situacion: 'Qué tiempo anotar si se suspende a los cinco minutos.',
    aqui: 'Se anotan 300 segundos.',
    nota: 'Trescientos es el tiempo que trabajó, pero no significa lo mismo que en quien terminó justo entonces. Escribe «suspendida» al lado y cuántas figuras llevaba: es lo que alguien necesitará para entender ese 300.',
  },
} as const satisfies Record<`senalamiento.${string}`, Silencio>
