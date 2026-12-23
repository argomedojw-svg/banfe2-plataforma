import type { Capitulo, Fuente } from '../tipos'

const seccion = (nombre: string): Fuente => ({ obra: 'manual', capitulo: 1, seccion: nombre })
const introduccion = seccion('Introducción')
const neuroanatomia = seccion('Neuroanatomía funcional de los lóbulos frontales')
const neurodesarrollo = seccion('Neurodesarrollo de la corteza prefrontal')
const evaluacion = seccion('Evaluación neuropsicológica de las funciones ejecutivas')

export const CAPITULO_1: Capitulo = {
  numero: 1,
  nombre: 'Conceptos generales',
  trata: 'Qué hacen los lóbulos frontales, sus regiones y cómo maduran',
  momento: 'antes',
  lecciones: [
    {
      id: 'lobulos-frontales',
      titulo: 'Qué hacen los lóbulos frontales',
      bloques: [
        { tipo: 'cita', cita: 'teoria.centro-ejecutivo' },
        {
          tipo: 'resumen',
          texto:
            'Planean la conducta, eligen entre varias opciones, la ajustan mientras ocurre y comprueban si llegó a la meta.',
          fuente: introduccion,
        },
        {
          tipo: 'analogia',
          texto:
            'Quien dirige una orquesta no toca ningún instrumento: decide cuál entra, cuándo y con qué fuerza. Si falta, cada instrumento sigue sonando bien por su cuenta, pero la obra se desordena.',
          limite:
            'Aquí no hay una sola persona al frente. El manual describe varios procesos distintos, repartidos en varias regiones y conectados con el resto del cerebro.',
        },
        {
          tipo: 'resumen',
          texto:
            'Por eso un daño aquí se nota en cosas muy distintas: desde regular las emociones y la conducta social hasta pensar en abstracto.',
          fuente: introduccion,
        },
      ],
      detalle: {
        titulo: 'Dónde están y con qué palabras lo dice el manual',
        bloques: [
          { tipo: 'cita', cita: 'teoria.situacion' },
          { tipo: 'cita', cita: 'teoria.sistema' },
          { tipo: 'cita', cita: 'teoria.consecuencias' },
          { tipo: 'cita', cita: 'teoria.traumatismo' },
        ],
      },
    },
    {
      id: 'funciones-ejecutivas',
      titulo: 'No hay una sola función ejecutiva',
      bloques: [
        { tipo: 'cita', cita: 'teoria.no-unitaria' },
        {
          tipo: 'datos',
          filas: [
            ['Organización', 'Agrupar la información y poner las acciones en secuencia'],
            ['Control inhibitorio', 'Frenar las respuestas impulsivas'],
            ['Flexibilidad mental', 'Soltar una estrategia que ya no sirve y probar otra'],
            ['Generación de hipótesis', 'Proponer varias salidas para una misma situación'],
            ['Planeación', 'Ordenar los pasos para llegar a la meta con menos tiempo y esfuerzo'],
            ['Actitud abstracta', 'Mirar la información por su lado más abstracto'],
            ['Memoria de trabajo', 'Mantener la información en línea mientras se usa'],
          ],
          fuente: introduccion,
        },
        {
          tipo: 'nota',
          texto:
            'Por eso un solo número no basta. Dos personas con el mismo total pueden fallar en procesos distintos: el total se lee siempre junto a las áreas y el perfil.',
        },
      ],
      detalle: {
        titulo: 'La definición completa',
        bloques: [
          { tipo: 'cita', cita: 'teoria.funciones-ejecutivas' },
          {
            tipo: 'resumen',
            texto:
              'Regulan habilidades más básicas y muy practicadas, tanto motoras como cognitivas: leer, recordar o hablar.',
            fuente: introduccion,
          },
        ],
      },
    },
    {
      id: 'metacognicion',
      titulo: 'Un escalón por encima: la metacognición',
      bloques: [
        { tipo: 'cita', cita: 'teoria.metacognicion' },
        {
          tipo: 'resumen',
          texto:
            'Regula a las funciones ejecutivas igual que estas regulan a otras más básicas. El manual la pone en lo más alto y aclara que no la considera una función ejecutiva.',
          fuente: introduccion,
        },
        {
          tipo: 'analogia',
          texto:
            'Las funciones ejecutivas conducen el auto: miran, deciden y giran. La metacognición mira el tablero y avisa: «vas más rápido de lo que creías».',
          limite:
            'En un auto, el tablero mide por su cuenta. Aquí quien mide es también quien conduce, y puede equivocarse al medirse. Eso es justo lo que busca Metamemoria.',
        },
        {
          tipo: 'subpruebas',
          rotulo: 'La evalúa',
          subpruebas: ['metamemoria'],
          fuente: { obra: 'manual', capitulo: 2, seccion: 'Estructura' },
        },
      ],
    },
    {
      id: 'regiones',
      titulo: 'Las regiones de la corteza prefrontal',
      bloques: [
        {
          tipo: 'figura',
          figura: 'regiones',
          pie: 'Dibujo esquemático de esta aplicación: sitúa las regiones, no las mide. La anterior y la orbital se ven desde los dos lados.',
          fuente: neuroanatomia,
        },
        {
          tipo: 'datos',
          filas: [
            ['Dorsolateral', 'Planeación, memoria de trabajo, fluidez, flexibilidad y secuencias'],
            ['Anterior, o polo frontal', 'Metacognición, cognición social y conocimiento de sí'],
            ['Orbital', 'Emociones, control de la conducta y decisiones con riesgo'],
            ['Medial', 'Inhibición, detección de conflictos y esfuerzo de atención'],
          ],
          fuente: neuroanatomia,
        },
        {
          tipo: 'nota',
          texto:
            'No confundas las dos listas de tres. El capítulo 1 divide la corteza en orbital, medial y dorsolateral. La batería une las dos primeras en «orbitomedial» y separa de la dorsolateral su parte anterior.',
        },
      ],
      detalle: {
        titulo: 'Las áreas de Brodmann y el texto del manual',
        bloques: [
          {
            tipo: 'datos',
            filas: [
              ['Área 10', 'Polo frontal: metacognición. En su cara medial, teoría de la mente'],
              ['Área 13', 'Orbital, ventromedial: situaciones y condiciones de riesgo'],
              ['Área 47-12', 'Orbital, lateral: matices negativos y positivos de las emociones'],
              ['Área 24', 'Cíngulo anterior: funciona integrada con la región medial'],
              ['Área 32', 'Medial inferior: respuestas del cuerpo ante estímulos afectivos'],
            ],
            fuente: neuroanatomia,
          },
          { tipo: 'cita', cita: 'teoria.tres-regiones' },
          { tipo: 'cita', cita: 'teoria.dorsolateral' },
          { tipo: 'cita', cita: 'teoria.orbital' },
          { tipo: 'cita', cita: 'teoria.medial' },
        ],
      },
    },
    {
      id: 'hemisferios',
      titulo: 'Izquierda y derecha no hacen lo mismo',
      bloques: [
        {
          tipo: 'columnas',
          columnas: [
            {
              titulo: 'Corteza prefrontal izquierda',
              puntos: [
                'Planear en secuencia',
                'Fluidez verbal',
                'Memoria de trabajo con palabras',
                'Rutinas que se usan a menudo',
                'Decisiones con una sola respuesta correcta',
              ],
            },
            {
              titulo: 'Corteza prefrontal derecha',
              puntos: [
                'Construir y diseñar figuras',
                'Memoria de trabajo con imágenes',
                'Humor, conducta y cognición social',
                'Situaciones nuevas',
                'Decisiones que dependen de la persona y del momento',
              ],
            },
          ],
          fuente: seccion('Diferencias hemisféricas'),
        },
        {
          tipo: 'datos',
          filas: [
            [
              '¿Qué línea de metro tomo para ir a la universidad?',
              'Más propia de la izquierda: la respuesta es la misma para cualquiera',
            ],
            [
              '¿Qué ropa me pondré hoy para ir al cine?',
              'Más propia de la derecha: depende de quién decide y de cuándo',
            ],
          ],
          fuente: seccion('Diferencias hemisféricas'),
        },
        {
          tipo: 'nota',
          texto:
            'La BANFE-2 no da un resultado por lado: sus totales van por área. Una puntuación baja en Fluidez verbal no permite escribir «hemisferio izquierdo».',
        },
      ],
      detalle: {
        titulo: 'Una reserva del propio manual',
        bloques: [{ tipo: 'cita', cita: 'teoria.hemisferios' }],
      },
    },
    {
      id: 'neurodesarrollo',
      titulo: 'La última en madurar',
      bloques: [
        { tipo: 'cita', cita: 'teoria.ultima' },
        {
          tipo: 'figura',
          figura: 'maduracion',
          pie: 'Qué cambia en la corteza prefrontal según la edad. Debajo, los grupos normativos hasta los 30 años.',
          fuente: neurodesarrollo,
        },
        {
          tipo: 'analogia',
          texto:
            'Madurar también es quitar. Se parece a podar un frutal: con menos ramas, las que quedan reciben más y dan mejor fruto.',
          limite:
            'A un árbol lo poda alguien que decide qué corta. Aquí se pierden las conexiones que no se repiten: lo que se vive y se practica también cuenta.',
        },
        {
          tipo: 'nota',
          texto:
            'Por eso las normas cambian cada dos años hasta los 15 y después abarcan décadas. El mismo número de errores no significa lo mismo a los 7 que a los 13.',
        },
      ],
      detalle: {
        titulo: 'Los datos con su autoría, y el papel del ambiente',
        bloques: [
          {
            tipo: 'columnas',
            columnas: [
              {
                titulo: 'Procesos que suman',
                puntos: [
                  'Proliferación: aumentan las células',
                  'Arborización: crecen las dendritas',
                  'Mielinización: los axones se recubren',
                ],
              },
              {
                titulo: 'Procesos que restan',
                puntos: ['Apoptosis: mueren células', 'Poda: se eliminan conexiones'],
              },
            ],
            fuente: neurodesarrollo,
          },
          {
            tipo: 'datos',
            filas: [
              ['Tamaño', '90 % del adulto a los cinco años (Lenroot y Giedd, 2006)'],
              [
                'Densidad sináptica',
                'Máxima a los tres años y medio, un 50 % más que en adultos (Huttenlocher y Dabholkar, 1997)',
              ],
              [
                'Sustancia gris',
                'Máxima a los 11 años en mujeres y a los 12 en hombres (Lenroot y Giedd, 2006)',
              ],
              ['Sustancia blanca', 'Aumenta de los 4 a los 13 años (Giedd y otros, 1999)'],
              ['Mielina', 'Se completa en la tercera década (Sowell y otros, 2001)'],
            ],
            fuente: neurodesarrollo,
          },
          { tipo: 'cita', cita: 'teoria.ambiente' },
        ],
      },
    },
    {
      id: 'dano-temprano',
      titulo: 'Un daño temprano puede tardar en verse',
      bloques: [
        {
          tipo: 'resumen',
          texto:
            'Un daño prefrontal al nacer o en los primeros años tiene consecuencias importantes y, sin embargo, puede pasar inadvertido mucho tiempo.',
          fuente: evaluacion,
        },
        {
          tipo: 'datos',
          filas: [
            ['Aún no se adquiere', 'Abstraer, por ejemplo, no se logra a edades tempranas'],
            ['Nadie lo pide todavía', 'Resolver problemas complejos se exige más tarde'],
            ['Lo sostiene otra región', 'En ese momento, la función no depende de la zona dañada'],
            ['La prueba no alcanza', 'Faltan métodos bastante sensibles para detectarlo pronto'],
          ],
          fuente: evaluacion,
        },
        {
          tipo: 'analogia',
          texto:
            'Un peldaño roto en el tercer piso no molesta a quien aún vive en el primero. Se descubre al subir.',
          limite:
            'El peldaño se queda como está. Un cerebro en desarrollo es más sensible al ambiente que le rodea, para bien y para mal.',
        },
        {
          tipo: 'nota',
          texto:
            'Un resultado normal a los 7 años no descarta dificultades después. Con 6 y 7 años la batería usa nueve de las quince subpruebas: hay funciones que ni siquiera se miran.',
        },
      ],
      detalle: {
        titulo: 'Desde qué edad se puede evaluar',
        bloques: [
          { tipo: 'cita', cita: 'teoria.dano-temprano' },
          { tipo: 'cita', cita: 'teoria.desde-seis' },
        ],
      },
    },
    {
      id: 'area-principal',
      titulo: 'Una puntuación baja no señala un lugar',
      bloques: [
        { tipo: 'cita', cita: 'teoria.area-principal' },
        {
          tipo: 'analogia',
          texto:
            'Una lámpara que no enciende puede tener mal el foco, el interruptor o la instalación. Que falle no dice cuál.',
          limite:
            'En una casa cambias pieza por pieza hasta dar con la mala. En una persona comparas varias subpruebas, su historia y otras evaluaciones, y aun así te queda una hipótesis.',
        },
        {
          tipo: 'contradiccion',
          lecturas: [
            {
              texto:
                'Según el trastorno, «podemos precisar el área cortical del sistema que se ha afectado».',
              fuente: { obra: 'manual', capitulo: 2, seccion: 'Mapa conceptual' },
            },
            {
              texto:
                'Por lo general, el daño frontal «no está focalizado en una región o área».',
              fuente: {
                obra: 'manual',
                capitulo: 4,
                seccion: 'Cuestionario neuropsicológico de daño frontal',
              },
            },
          ],
          manda:
            'la segunda, que es la prudente. Una puntuación baja orienta sobre qué proceso mirar mejor; no localiza una lesión.',
        },
        {
          tipo: 'nota',
          texto:
            'Al redactar, escribe «el rendimiento es compatible con dificultades de planeación», no «tiene daño dorsolateral». Lo primero describe lo que viste. Lo segundo afirma algo que la prueba no ve.',
        },
      ],
      detalle: {
        titulo: 'Por qué: complejidad contra precisión',
        bloques: [
          { tipo: 'cita', cita: 'teoria.complejidad' },
          {
            tipo: 'resumen',
            texto:
              'La batería eligió tareas poco complejas para ganar precisión. Aun así, cada una necesita varias zonas de la corteza prefrontal y del resto del cerebro.',
            fuente: seccion('Complejidad vs precisión neuropsicológica'),
          },
        ],
      },
    },
  ],
}
