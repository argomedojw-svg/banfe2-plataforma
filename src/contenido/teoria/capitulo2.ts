import type { Capitulo, Fuente } from '../tipos'

const mapa: Fuente = { obra: 'manual', capitulo: 2, seccion: 'Mapa conceptual' }
const estructura: Fuente = { obra: 'manual', capitulo: 2, seccion: 'Estructura' }

export const CAPITULO_2: Capitulo = {
  numero: 2,
  nombre: 'Descripción de la batería',
  trata: 'Las tres áreas, sus quince subpruebas y qué proceso mira cada una',
  momento: 'antes',
  lecciones: [
    {
      id: 'tres-areas',
      titulo: 'Las tres áreas y sus quince subpruebas',
      bloques: [
        { tipo: 'esquema' },
        {
          tipo: 'nota',
          texto:
            'Tres subpruebas alimentan dos áreas a la vez: Laberintos, Clasificación de cartas y Clasificaciones semánticas. Si una sale mal, puede arrastrar a las dos. No las cuentes como dos pruebas de que algo falla: es la misma tarea.',
        },
      ],
      detalle: {
        titulo: 'Qué evalúa cada una, según el capítulo 2',
        bloques: [
          { tipo: 'cita', cita: 'teoria.criterio' },
          {
            tipo: 'datos',
            filas: [
              ['Efecto Stroop, A y B', 'Control inhibitorio'],
              ['Juego de cartas', 'Detectar y evitar el riesgo; mantener lo que beneficia'],
              ['Laberintos', 'Respetar límites y seguir reglas. También, planear en el espacio'],
              ['Señalamiento autodirigido', 'Usar la memoria de trabajo para señalar figuras por su cuenta'],
              ['Memoria visoespacial', 'Retener y repetir el orden de una serie de figuras'],
              ['Ordenamiento alfabético', 'Manipular y ordenar en la mente las palabras retenidas'],
              ['Clasificación de cartas', 'Generar una hipótesis y cambiarla con flexibilidad'],
              ['Torre de Hanoi', 'Anticipar acciones en secuencia, hacia delante y hacia atrás'],
              ['Resta y suma consecutivas', 'Desarrollar secuencias en orden inverso'],
              ['Fluidez verbal', 'Producir en poco tiempo la mayor cantidad de verbos'],
              ['Clasificaciones semánticas', 'Producir muchos grupos, y que sean abstractos'],
              ['Selección de refranes', 'Comprender, comparar y elegir sentidos figurados'],
              ['Metamemoria', 'Elegir una estrategia, predecir el resultado y ajustar la predicción'],
            ],
            fuente: estructura,
          },
          {
            tipo: 'contradiccion',
            lecturas: [
              {
                texto:
                  'Clasificación de cartas depende de la dorsolateral; Clasificaciones semánticas, de la anterior.',
                fuente: estructura,
              },
              {
                texto:
                  'Los errores de mantenimiento de Cartas suman en la orbitomedial, y tres de las cuatro puntuaciones de Semánticas, en la dorsolateral.',
                fuente: { obra: 'protocolo', seccion: 'hoja de resumen' },
              },
            ],
            manda:
              'la hoja de resumen, porque es la que se suma. El capítulo 2 asigna cada prueba entera a una región; la hoja reparte puntuación por puntuación.',
          },
        ],
      },
    },
    {
      id: 'mapa',
      titulo: 'De lo básico a lo complejo',
      bloques: [
        {
          tipo: 'figura',
          figura: 'mapa-conceptual',
          pie: 'La tabla 2-1, de abajo arriba: de menor a mayor complejidad. Bajo cada proceso, la subprueba que lo evalúa.',
          fuente: mapa,
        },
        {
          tipo: 'nota',
          texto:
            'Léelo como una escalera y mira primero los peldaños de abajo. Quien no frena un impulso o no retiene la consigna puede fallar en Torre de Hanoi sin que su planeación esté mal.',
        },
        { tipo: 'silencio', silencio: 'general.codificacion' },
      ],
      detalle: {
        titulo: 'Dónde no coinciden el mapa y la hoja de resumen',
        bloques: [
          {
            tipo: 'contradiccion',
            lecturas: [
              {
                texto: 'La secuenciación inversa, que miden resta y suma, es función ejecutiva.',
                fuente: mapa,
              },
              {
                texto: 'Resta y suma van en el subtotal de memoria de trabajo.',
                fuente: { obra: 'protocolo', seccion: 'hoja de resumen' },
              },
            ],
            manda:
              'la hoja, para sumar. El resultado no cambia: los dos subtotales forman juntos el área dorsolateral.',
          },
        ],
      },
    },
    {
      id: 'sistema-funcional',
      titulo: 'Por qué se anota cómo falla',
      bloques: [
        { tipo: 'cita', cita: 'teoria.cualitativo' },
        {
          tipo: 'resumen',
          texto:
            'Detrás está la idea de sistema funcional, de Luria: cada estructura aporta algo propio al conjunto, y según cuál falle el error es distinto.',
          fuente: mapa,
        },
        {
          tipo: 'datos',
          filas: [
            [
              'Laberintos',
              'Atravesar paredes es no respetar un límite; entrar a un camino sin salida, planear mal',
            ],
            [
              'Clasificación de cartas',
              'Perseverar es insistir en lo que no sirve; el error de mantenimiento, soltar lo que sí servía',
            ],
            [
              'Metamemoria',
              'Un error positivo es sobrestimar lo que recordará; uno negativo, subestimarlo',
            ],
          ],
          fuente: { obra: 'manual', capitulo: 2, seccion: 'Descripción de las pruebas' },
        },
        {
          tipo: 'analogia',
          texto:
            'En una carrera de relevos, el tiempo final dice que algo salió mal, pero no qué. Para saberlo hay que mirar los cambios de testigo.',
          limite:
            'En los relevos se corre por turnos. En el cerebro las piezas trabajan a la vez, y a veces una cubre a otra.',
        },
      ],
      detalle: {
        titulo: 'La idea de Luria, en palabras del manual',
        bloques: [
          { tipo: 'cita', cita: 'teoria.sistema-funcional' },
          { tipo: 'cita', cita: 'teoria.eslabon' },
        ],
      },
    },
  ],
}
