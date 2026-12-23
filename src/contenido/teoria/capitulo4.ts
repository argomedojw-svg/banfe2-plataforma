import type { Capitulo, Fuente } from '../tipos'

const seccion = (nombre: string): Fuente => ({ obra: 'manual', capitulo: 4, seccion: nombre })
const materiales = seccion('Materiales')
const tiempo = seccion('Tiempo de aplicación')
const naturales = seccion('Cálculo de puntuaciones naturales')
const normalizadas = seccion('Cálculo de puntuaciones normalizadas')
const perfil = seccion('Perfil general de ejecución')
const caso = seccion('Caso de estudio')
const cuestionario = seccion('Cuestionario neuropsicológico de daño frontal')

export const CAPITULO_4: Capitulo = {
  numero: 4,
  nombre: 'Aplicación y calificación',
  trata: 'Con qué, a quién y cómo se llega de la hoja de registro al nivel',
  momento: 'despues',
  lecciones: [
    {
      id: 'materiales',
      titulo: 'Qué tener listo antes de empezar',
      bloques: [
        {
          tipo: 'datos',
          filas: [
            ['Manual', 'Cómo se aplica cada tarea y cómo se califica'],
            ['Protocolo', 'Donde registras las respuestas'],
            ['Láminas', 'Cinco'],
            ['Juego de cartas', 'Cinco pilas de puntos y cinco de castigos, de 18 cartas cada una'],
            ['Tarjetas para clasificar', 'Una pila de 64'],
            ['Torre de Hanoi', 'Una base de madera con tres postes y cuatro discos'],
          ],
          fuente: materiales,
        },
        {
          tipo: 'nota',
          texto:
            'La lista no trae dos cosas que casi todas las subpruebas piden después: un lápiz y un cronómetro. Añade una hoja aparte para escribir lo que observas.',
        },
        { tipo: 'enlace', texto: 'Preparar la mesa de cada subprueba', ruta: '/practicar' },
      ],
      detalle: {
        titulo: 'El cuestionario de daño frontal, que aquí no está',
        bloques: [
          {
            tipo: 'resumen',
            texto:
              'El manual describe también un cuestionario sobre la conducta diaria, el MP100-3. En esta aplicación su lugar queda reservado y sin contenido.',
            fuente: cuestionario,
          },
          {
            tipo: 'contradiccion',
            lecturas: [
              {
                texto: 'Son 40 reactivos que se califican de 1 a 5, y lo responden paciente y familiar.',
                fuente: {
                  obra: 'manual',
                  capitulo: 2,
                  seccion: 'Cuestionario neuropsicológico de daño frontal',
                },
              },
              {
                texto: 'Cada característica presente vale un punto, con un máximo de 40.',
                fuente: cuestionario,
              },
            ],
            manda:
              'ninguna. Si algún día lo aplicas, decide antes con quien te supervise cuál de las dos formas usar: sus totales no se pueden comparar.',
          },
        ],
      },
    },
    {
      id: 'a-quien',
      titulo: 'No todo se aplica a todas las edades',
      bloques: [
        {
          tipo: 'figura',
          figura: 'quien-hace-cada-una',
          pie: 'Qué se aplica según la edad. Sale de las puntuaciones que suma cada grupo.',
          fuente: { obra: 'manual', capitulo: 'A', seccion: 'tablas A-1 a A-9' },
        },
        {
          tipo: 'nota',
          texto:
            'Lo que no toca no se pide ni se suma, y no es un fallo. Las tablas de cada grupo ya cuentan con ello: por eso los totales de un niño de 7 años son mucho más bajos que los de una persona adulta.',
        },
        { tipo: 'cita', cita: 'teoria.no-aplicables' },
      ],
      detalle: {
        titulo: 'Y si debía hacerla y no la hizo: el 999',
        bloques: [
          { tipo: 'cita', cita: 'teoria.999' },
          {
            tipo: 'nota',
            texto:
              '999 es una etiqueta, no una cantidad. Aquí se guarda como «no aplicada» para que nunca entre en una suma ni se confunda con un cero. Un cero sí es un resultado: cero aciertos, o cero errores.',
          },
          { tipo: 'silencio', silencio: 'general.falta' },
        ],
      },
    },
    {
      id: 'tiempo',
      titulo: 'Cuánto dura la aplicación',
      bloques: [
        {
          tipo: 'contradiccion',
          lecturas: [
            { texto: 'Unos 50 minutos.', fuente: tiempo },
            {
              texto: 'De 30 a 40 minutos.',
              fuente: { obra: 'manual', capitulo: 3, seccion: 'Características de la muestra' },
            },
          ],
          manda:
            'los 50 minutos, que están en el capítulo de aplicación. Cambia con la edad, la escolaridad y el trastorno por el que se consulta.',
        },
        {
          tipo: 'resumen',
          texto:
            'Unas tareas se cronometran y otras se cortan al llegar a su límite. En el protocolo las señala el dibujo de un reloj.',
          fuente: tiempo,
        },
        { tipo: 'silencio', silencio: 'general.sesiones' },
      ],
    },
    {
      id: 'camino',
      titulo: 'De lo que anotas al nivel, en cinco pasos',
      bloques: [
        {
          tipo: 'figura',
          figura: 'camino-del-numero',
          pie: 'El área orbitomedial del caso del manual: 55 años, 17 de escolaridad.',
          fuente: caso,
        },
        {
          tipo: 'analogia',
          texto:
            'Segundos, errores y aciertos son monedas de países distintos: no se suman tal cual. Codificar es cambiarlas a una sola, del 1 al 5, donde 5 siempre es lo mejor.',
          limite:
            'En una casa de cambio, el doble de dinero da el doble. Aquí se pierde detalle: a los 40 años y con 12 de escolaridad, atravesar 3 paredes y atravesar 9 valen lo mismo, un 1.',
        },
        {
          tipo: 'nota',
          texto:
            'El total no es el promedio de las tres áreas: se suman sus naturales y esa suma se busca en su propia columna. En este caso las áreas dan 85, 90 y 58, y el total da 57, menos que cualquiera de ellas.',
        },
      ],
      detalle: {
        titulo: 'Qué se codifica y qué se suma tal cual',
        bloques: [
          { tipo: 'cita', cita: 'general.codificar' },
          { tipo: 'cita', cita: 'general.directas' },
          {
            tipo: 'datos',
            filas: [
              [
                'Se codifican',
                'Tiempos, errores, perseveraciones, movimientos y ensayos, y todo lo de Semánticas y del Juego de cartas',
              ],
              [
                'Se suman tal cual',
                'Los aciertos de Señalamiento, Resta, Suma, Cartas, Stroop A y B y Refranes, y la secuencia máxima de Memoria visoespacial',
              ],
              ['La excepción', 'Los aciertos de Fluidez verbal sí se codifican'],
            ],
            fuente: { obra: 'protocolo', seccion: 'hoja de resumen' },
          },
          { tipo: 'cita', cita: 'teoria.suma' },
        ],
      },
    },
    {
      id: 'redondeo',
      titulo: 'Qué hacer con los decimales',
      bloques: [
        { tipo: 'cita', cita: 'general.redondeo' },
        {
          tipo: 'datos',
          filas: [
            ['Promedio de 3.4', 'Se anota 3'],
            ['Promedio de 4.6', 'Se anota 5'],
          ],
          fuente: naturales,
        },
        { tipo: 'silencio', silencio: 'general.medio' },
        {
          tipo: 'nota',
          texto:
            'Te lo encontrarás en cuatro sitios: el tiempo promedio de Laberintos, el promedio de animales de Semánticas, el porcentaje de riesgo del Juego de cartas y los aciertos de Refranes, donde una respuesta cercana vale medio punto.',
        },
      ],
    },
    {
      id: 'escala',
      titulo: 'La puntuación normalizada mide una distancia',
      bloques: [
        {
          tipo: 'figura',
          figura: 'dos-reglas',
          pie: 'La misma distancia a la media con dos reglas: la de los totales y la del perfil.',
          fuente: normalizadas,
        },
        {
          tipo: 'nota',
          texto:
            '85 no quiere decir «85 % bien». Quiere decir que la persona quedó una desviación estándar por debajo de la media de su grupo.',
        },
        { tipo: 'cita', cita: 'teoria.normalizadas' },
      ],
      detalle: {
        titulo: 'Cuánta gente cae en cada nivel',
        bloques: [
          {
            tipo: 'nota',
            texto:
              'Si los totales siguieran la curva normal, de cada 100 personas sanas 70 quedarían en el nivel normal, 15 en normal alto, 13 en alteración leve-moderada y 2 en severa.',
          },
          {
            tipo: 'nota',
            texto:
              'El manual no dice que la sigan. Aun así la cuenta avisa de algo: unas 15 de cada 100 personas sanas pueden salir con un nivel que se llama «alteración». El nombre del nivel describe un número, no a la persona.',
          },
        ],
      },
    },
    {
      id: 'dos-cifras',
      titulo: 'Dos cifras en las que el manual se contradice',
      bloques: [
        {
          tipo: 'contradiccion',
          lecturas: [
            { texto: 'La desviación estándar es 15.', fuente: normalizadas },
            { texto: 'La desviación estándar es 10.', fuente: caso },
          ],
          manda:
            '15. Es la única que encaja con sus propios niveles: de 85 a 115 hay una desviación a cada lado de 100. Los capítulos 3 y 4 la repiten, y el 10 aparece una sola vez.',
        },
        {
          tipo: 'contradiccion',
          lecturas: [
            { texto: 'Alteración severa es «69 o menos».', fuente: normalizadas },
            {
              texto: 'Alteración severa es «menos de 69».',
              fuente: { obra: 'manual', capitulo: 3, seccion: 'Características de la muestra' },
            },
          ],
          manda:
            '«69 o menos». Con la otra, un 69 exacto no tendría nivel: la leve-moderada empieza en 70.',
        },
        {
          tipo: 'nota',
          texto:
            'Un punto cambia el nombre del nivel, pero no a la persona. Entre 69 y 70 no pasa nada especial. Escribe siempre el número junto al nivel.',
        },
      ],
    },
    {
      id: 'sensibilidad',
      titulo: 'Cuánto mueve un solo punto',
      bloques: [
        {
          tipo: 'figura',
          figura: 'sensibilidad',
          pie: 'Puntos normalizados que se mueven, en promedio, por cada punto natural.',
          fuente: { obra: 'manual', capitulo: 'B', seccion: 'tablas B-1 a B-10' },
        },
        {
          tipo: 'nota',
          texto:
            'La prefrontal anterior es la más sensible. De 31 a 55 años con escolaridad de 10 a 24, 18 naturales dan 90, normal; 17 dan 83, alteración leve-moderada. Esa distancia es un refrán.',
        },
        {
          tipo: 'nota',
          texto:
            'En el informe no escribas «cambió de nivel» por uno o dos puntos naturales. Di cuántos puntos hay detrás y si otras subpruebas apuntan a lo mismo.',
        },
      ],
      detalle: {
        titulo: 'Por qué pasa',
        bloques: [
          {
            tipo: 'nota',
            texto:
              'La prefrontal anterior suma pocas puntuaciones, cinco como mucho, y cada una pesa más. La dorsolateral suma hasta treinta: un punto se diluye.',
          },
          {
            tipo: 'nota',
            texto:
              'En la orbitomedial, desde los 8 años, pesan sobre todo los aciertos de Stroop. En el caso del manual son 165 de sus 193 puntos: con diez menos, el área caería de 85, normal, a 55, alteración severa.',
          },
        ],
      },
    },
    {
      id: 'perfil',
      titulo: 'El perfil: cada puntuación por separado',
      bloques: [
        { tipo: 'cita', cita: 'teoria.perfil' },
        {
          tipo: 'datos',
          filas: [
            ['14 a 19', 'Normal alto'],
            ['7 a 13', 'Normal'],
            ['4 a 6', 'Alteración leve-moderada'],
            ['1 a 3', 'Alteración severa'],
          ],
          fuente: { obra: 'perfiles', seccion: 'columnas externas y bandas' },
        },
        {
          tipo: 'nota',
          texto:
            'Con 45 puntuaciones, alguna baja es lo esperable. Si siguieran la curva normal, una persona sana tendría cinco o seis por debajo de 7. Busca varias que apunten al mismo proceso; una sola dice poco.',
        },
        {
          tipo: 'enlace',
          texto: 'Ver el perfil del caso del manual',
          ruta: '/resultados/caso-del-manual',
        },
      ],
      detalle: {
        titulo: 'Cuando el perfil no da un solo número',
        bloques: [
          {
            tipo: 'nota',
            texto:
              'A veces una misma puntuación natural está impresa en varias filas. Entonces aquí se muestra el intervalo, por ejemplo «8 a 10», y no se elige una: la hoja no da motivo para preferirla.',
          },
          {
            tipo: 'contradiccion',
            lecturas: [
              {
                texto: 'La lista de grupos con perfil termina en 31 a 55 años.',
                fuente: perfil,
              },
              {
                texto: 'Hay perfiles y tablas para 56 a 65 y para 66 a 80 años.',
                fuente: { obra: 'perfiles', seccion: 'hojas de 56 a 65 y de 66 a 80 años' },
              },
            ],
            manda:
              'los once grupos. Los dos últimos se agregaron en esta edición, y la lista parece no haberse actualizado.',
          },
          { tipo: 'cita', cita: 'teoria.dos-rangos' },
        ],
      },
    },
    {
      id: 'caso-del-manual',
      titulo: 'El caso del manual, con su error',
      bloques: [
        {
          tipo: 'resumen',
          texto:
            'Una mujer de 55 años, abogada, con 17 de escolaridad. La evalúan seis meses después de operarla de un tumor de la hipófisis.',
          fuente: caso,
        },
        {
          tipo: 'figura',
          figura: 'caso-del-manual',
          pie: 'Los totales impresos en la figura 4-1 y los que salen al aplicar las tablas del propio manual.',
          fuente: caso,
        },
        {
          tipo: 'nota',
          texto:
            'A sus 6 perseveraciones de Señalamiento el manual les puso un código 1. La tabla A-9 da un 2. Un código mal copiado mueve dos totales. Aquí no cambia ningún nivel, pero pudo cambiarlo.',
        },
        {
          tipo: 'enlace',
          texto: 'Ver el caso y de dónde sale cada número',
          ruta: '/resultados/caso-del-manual',
        },
      ],
      detalle: {
        titulo: 'Otras dos cosas que no encajan',
        bloques: [
          {
            tipo: 'nota',
            texto:
              'Stroop B trae 84 aciertos y 4 errores, y solo hay 84 palabras. Con 80 aciertos, la orbitomedial pasa de 85 a 73: de normal a alteración leve-moderada. No se sabe cuál de los dos números está mal.',
          },
          {
            tipo: 'nota',
            texto:
              'El texto sitúa un tumor de la hipófisis en la «porción dorsolateral bilateral». La hipófisis está en la base del cráneo, lejos de esa zona. No uses este caso como prueba de que la batería localiza lesiones.',
          },
        ],
      },
    },
  ],
}
