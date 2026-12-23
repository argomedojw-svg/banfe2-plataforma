import { NOTA_DIDACTICA, type Capitulo, type Fuente } from '../tipos'

const seccion = (nombre: string): Fuente => ({ obra: 'manual', capitulo: 3, seccion: nombre })
const muestra = seccion('Características de la muestra')
const validez = seccion('Confiabilidad y validez')
const otros = seccion('Funciones ejecutivas y otros procesos cognitivos')

export const CAPITULO_3: Capitulo = {
  numero: 3,
  nombre: 'Datos normativos',
  trata: 'Con quién se compara a la persona y cuánto te puedes fiar',
  momento: 'despues',
  lecciones: [
    {
      id: 'muestra',
      titulo: 'Con quién se compara a la persona',
      bloques: [
        {
          tipo: 'resumen',
          texto:
            'Las normas salen de 450 personas sin alteraciones conocidas, de 6 a 80 años. No se eligieron al azar: el manual declara un muestreo por conveniencia.',
          fuente: muestra,
        },
        {
          tipo: 'columnas',
          columnas: [
            {
              titulo: '142 niños',
              puntos: [
                '50 % hombres y 50 % mujeres',
                'Edad media de 10.44 años, DE\u00a02.92',
                'Escolaridad media de 4.67 años, DE\u00a02.69',
              ],
            },
            {
              titulo: '308 adultos',
              puntos: [
                '58.6 % hombres y 41.4 % mujeres',
                'Edad media de 33.43 años, DE\u00a013.20',
                'Escolaridad media de 12.26 años, DE\u00a05.29',
              ],
            },
          ],
          fuente: muestra,
        },
        {
          tipo: 'nota',
          texto:
            'Por conveniencia quiere decir «quienes estaban a mano». Sirve para tener una referencia, pero no asegura que esas personas representen a su país, y menos a otro.',
        },
        { tipo: 'silencio', silencio: 'general.pais' },
      ],
      detalle: {
        titulo: 'Quién pudo entrar en la muestra',
        bloques: [
          {
            tipo: 'datos',
            filas: [
              ['Historia clínica', 'Sin alteraciones neurológicas ni psiquiátricas'],
              ['Consumo', 'Sin alcoholismo ni farmacodependencia'],
              ['Cuerpo', 'Sin limitaciones físicas que impidan hacer las pruebas'],
              ['Vista y oído', 'Normales, o corregidos'],
              ['Niños', 'Sin repetir curso y con promedio escolar de ocho o más'],
              ['Adultos', 'Funcionalmente independientes'],
            ],
            fuente: muestra,
          },
          {
            tipo: 'nota',
            texto:
              'Fíjate en los niños: la vara son quienes nunca repitieron y sacan ocho o más. Quien va peor en la escuela parte por debajo de ese grupo, y eso, por sí solo, no es una alteración.',
          },
        ],
      },
    },
    {
      id: 'grupos',
      titulo: 'Once grupos, y a quién dejan fuera',
      bloques: [
        {
          tipo: 'figura',
          figura: 'grupos',
          pie: 'Cada recuadro es un grupo con sus propias tablas. Lo rayado no tiene normas. Tampoco las hay antes de los 6 años, después de los 80 ni, desde los 16, con menos de 4 o más de 24 de escolaridad.',
          fuente: muestra,
        },
        {
          tipo: 'resumen',
          texto:
            'El manual habla de nueve grupos porque cuenta solo la edad. Dos se parten además por escolaridad, de 16 a 30 y de 31 a 55: de ahí los once.',
          fuente: muestra,
        },
        { tipo: 'cita', cita: 'teoria.escolaridad' },
        {
          tipo: 'nota',
          texto:
            'Fuera de los recuadros puedes registrar lo que hizo la persona, pero no hay con quién compararla. Tomar el grupo más parecido da un número con aspecto de resultado, y no es el suyo.',
        },
        { tipo: 'silencio', silencio: 'general.por-grupo' },
      ],
    },
    {
      id: 'confiabilidad',
      titulo: 'Que dos personas califiquen parecido',
      bloques: [
        { tipo: 'cita', cita: 'teoria.acuerdo' },
        {
          tipo: 'analogia',
          texto:
            'Dos jueces puntúan el mismo salto. Un acuerdo de .80 dice que sus notas se parecen bastante si los dos siguen el reglamento.',
          limite:
            'No dice si quien saltó lo haría igual mañana, ni cuánto puede errar la nota. Son dos preguntas distintas, y el manual no responde a ninguna.',
        },
        { tipo: 'silencio', silencio: 'general.error' },
        {
          tipo: 'nota',
          texto:
            'Por eso practicas cada regla. El acuerdo depende de que quien aplica diga la consigna tal cual y cuente igual que los demás: el .80 es de quienes siguieron el manual, no de la hoja de papel.',
        },
      ],
      detalle: {
        titulo: 'Qué más falta por saber',
        bloques: [
          { tipo: 'silencio', silencio: 'general.acuerdo' },
          { tipo: 'silencio', silencio: 'general.repeticion' },
        ],
      },
    },
    {
      id: 'validez',
      titulo: 'Qué significa acertar un 90 %',
      bloques: [
        {
          tipo: 'datos',
          filas: [
            ['90 % de acierto', 'Al separar a pacientes con demencia de un grupo control'],
            [
              '85 % de acierto',
              'Con internos psicópatas y no psicópatas, y con secuelas de traumatismos moderados y severos',
            ],
          ],
          fuente: validez,
        },
        {
          tipo: 'figura',
          figura: 'de-cada-mil',
          pie: 'Una cuenta inventada: 1000 personas, 50 de ellas con demencia, y una prueba que acierta con el 90 % de cada grupo.',
          fuente: NOTA_DIDACTICA,
        },
        {
          tipo: 'nota',
          texto:
            'De los 140 resultados bajos, solo 45 son de personas con demencia: una de cada tres. No falla la prueba. Pasa siempre que lo que buscas es poco frecuente, y por eso un resultado bajo no basta.',
        },
        { tipo: 'silencio', silencio: 'general.clasificacion' },
      ],
      detalle: {
        titulo: 'Por qué sus autores la consideran válida',
        bloques: [
          {
            tipo: 'resumen',
            texto:
              'Eligieron pruebas muy usadas, con apoyo en estudios de daño cerebral y de neuroimagen. Después aplicaron la batería a grupos con depresión, demencia, consumo de sustancias, traumatismo, déficit de atención y psicopatía.',
            fuente: validez,
          },
          { tipo: 'cita', cita: 'teoria.generalizacion' },
          {
            tipo: 'nota',
            texto:
              'Esta frase promete más de lo que prueba. Que una tarea se use en todo el mundo permite comparar investigaciones. No demuestra que estas normas sirvan en otro país: eso se comprueba midiendo allí.',
          },
        ],
      },
    },
    {
      id: 'otros-procesos',
      titulo: 'Lo que esta batería no mira',
      bloques: [
        { tipo: 'cita', cita: 'teoria.otros-procesos' },
        {
          tipo: 'nota',
          texto:
            'También ocurre al revés. Quien no entiende la consigna o no oye bien fallará en Ordenamiento alfabético sin que su memoria de trabajo esté mal. Antes de culpar a lo ejecutivo, descarta lo anterior.',
        },
        {
          tipo: 'datos',
          filas: [
            [
              'Neuropsi Atención y Memoria',
              'De 6 a 85 años. Explora a fondo atención y memoria, con normas por edad y escolaridad',
            ],
            [
              'Neuropsi breve',
              'Unos 20 minutos. Un primer tamizaje: orientación, atención, memoria, lenguaje y funciones ejecutivas',
            ],
          ],
          fuente: otros,
        },
      ],
    },
  ],
}
