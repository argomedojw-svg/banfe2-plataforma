import { NOTA_DIDACTICA, type Fuente } from '../../contenido/tipos'
import { no, NO_LO_INDICA, si } from '../guion'
import type { Preguntas } from './tipos'

const seccion = (capitulo: 1 | 2 | 3 | 4, nombre: string): Fuente => ({
  obra: 'manual',
  capitulo,
  seccion: nombre,
})
const HOJA_DE_RESUMEN: Fuente = { obra: 'protocolo', seccion: 'hoja de resumen' }

/** La teoría y lo que vale para toda la batería. */
export const PREGUNTAS_DE_LA_BATERIA = {
  'general.mismo-total': {
    pregunta: 'Dos personas obtienen el mismo total. ¿Qué puedes concluir?',
    opciones: [
      si(
        'Solo que sus totales coinciden',
        'No hay una función ejecutiva unitaria: el mismo total puede salir de dificultades distintas. Mira las áreas y el perfil.',
      ),
      no(
        'Que sus funciones ejecutivas son iguales',
        'El total junta procesos distintos. Una puede fallar al inhibir y la otra al planear.',
      ),
      no(
        'Que su corteza prefrontal está igual de conservada',
        'La batería mide rendimiento, no tejido.',
      ),
    ],
    pantalla: 'funciones-ejecutivas',
    cita: 'teoria.no-unitaria',
  },
  'general.flexibilidad': {
    pregunta: 'Oye «incorrecto» cinco veces y sigue ordenando por color. ¿Qué proceso muestra dificultad?',
    opciones: [
      si(
        'La flexibilidad mental',
        'Es soltar una estrategia que ya no sirve y probar otra. Aquí no la suelta.',
      ),
      no(
        'La memoria de trabajo',
        'Es mantener la información en línea mientras se usa. El criterio lo recuerda: lo que no hace es cambiarlo.',
      ),
      no(
        'La planeación',
        'Es ordenar los pasos para llegar a una meta. Clasificar cada carta no pide varios pasos.',
      ),
    ],
    pantalla: 'funciones-ejecutivas',
    fuente: seccion(1, 'Introducción'),
  },
  'general.metacognicion': {
    pregunta: '¿Qué subprueba mira cómo juzga la persona su propia memoria?',
    opciones: [
      si(
        'Metamemoria',
        'Predice cuántas palabras recordará, y eso se compara con las que recuerda.',
      ),
      no(
        'Ordenamiento alfabético',
        'Mira si retiene y ordena palabras. Nunca le pides que prediga.',
      ),
      no(
        'Memoria visoespacial',
        'Mira cuántas figuras repite en orden, no qué piensa de su memoria.',
      ),
      no(
        'Señalamiento autodirigido',
        'Pide recordar lo ya señalado, pero no juzgar cuánto recordará.',
      ),
    ],
    pantalla: 'metacognicion',
    cita: 'teoria.metacognicion',
  },
  'general.orbitomedial': {
    pregunta: 'La batería habla de un área «orbitomedial». ¿Qué regiones del capítulo 1 junta?',
    opciones: [
      si('La orbital y la medial', 'El capítulo 1 las describe por separado; la batería las suma juntas.'),
      no(
        'La medial y la dorsolateral',
        'La dorsolateral es un área aparte, con su propia suma.',
      ),
      no(
        'La orbital y la anterior',
        'La anterior es una porción de la dorsolateral. La batería la suma aparte, como prefrontal anterior.',
      ),
    ],
    pantalla: 'regiones',
    cita: 'teoria.tres-regiones',
  },
  'general.region-orbital': {
    pregunta: '¿A qué región atribuye el manual regular las emociones y la conducta?',
    opciones: [
      si('A la orbital', 'Es su función principal, según Damasio (1998), citado en el capítulo 1.'),
      no(
        'A la dorsolateral',
        'A esa le atribuye planeación, memoria de trabajo, fluidez, flexibilidad y secuencias.',
      ),
      no(
        'A la anterior, o polo frontal',
        'A esa le atribuye la metacognición, la cognición social y el conocimiento de sí.',
      ),
    ],
    pantalla: 'regiones',
    cita: 'teoria.orbital',
  },
  'general.hemisferio': {
    pregunta: 'Sale baja en Fluidez verbal. ¿Puedes escribir «hemisferio izquierdo»?',
    opciones: [
      si(
        'No: la batería no da un resultado por lado',
        'Sus totales van por área. Además, una puntuación baja puede tener muchas causas.',
      ),
      no(
        'Sí: la fluidez depende de ese lado',
        'El manual relaciona la fluidez con la corteza izquierda. De ahí no se sigue que una puntuación baja señale una lesión allí.',
      ),
      no(
        'Sí, si también baja en Resta',
        'Dos puntuaciones bajas siguen sin decir dónde. Ningún total de la batería va por hemisferio.',
      ),
    ],
    pantalla: 'hemisferios',
    fuente: NOTA_DIDACTICA,
  },
  'general.madurar': {
    pregunta: '¿Por qué hay normas cada dos años hasta los 15 y luego abarcan décadas?',
    opciones: [
      si(
        'Porque la corteza prefrontal madura hasta tarde',
        'Es de las últimas en completarse. En esos años el rendimiento cambia deprisa, y el mismo error no significa lo mismo.',
      ),
      no(
        'Porque a los adultos se les aplica otra batería',
        'Es la misma. Cambian las tablas y, en los más pequeños, qué subpruebas se aplican.',
      ),
      no(
        'Porque los adultos no se equivocan',
        'Se equivocan, y sus tablas también tienen cinco códigos.',
      ),
    ],
    pantalla: 'neurodesarrollo',
    cita: 'teoria.ultima',
  },
  'general.dano-temprano': {
    pregunta: 'Tiene 7 años y una lesión frontal desde el nacimiento. Todo sale normal. ¿Qué escribes?',
    opciones: [
      si(
        'Que hoy rinde como su grupo, sin descartar dificultades después',
        'Un daño temprano puede no verse en los primeros años. Y a los 7 solo se aplican nueve subpruebas.',
      ),
      no(
        'Que la lesión no dejó consecuencias',
        'Puede que nadie le pida todavía lo que esa zona hará más adelante.',
      ),
      no(
        'Que la lesión no era frontal',
        'Un rendimiento normal no dice dónde está una lesión, ni que no exista.',
      ),
    ],
    pantalla: 'dano-temprano',
    cita: 'teoria.dano-temprano',
  },
  'general.redactar': {
    pregunta: '¿Cuál de estas frases puede ir en un informe?',
    opciones: [
      si(
        '«El rendimiento es compatible con dificultades de planeación»',
        'Describe lo que viste y deja abiertas otras explicaciones.',
      ),
      no(
        '«Tiene daño dorsolateral»',
        'La batería mide rendimiento: no ve lesiones. Y «área principal» no significa área exclusiva.',
      ),
      no(
        '«Los resultados confirman una lesión frontal»',
        'Una prueba no confirma una lesión. Eso pide historia, exploración e imagen.',
      ),
    ],
    pantalla: 'area-principal',
    cita: 'teoria.area-principal',
  },
  'general.dos-areas': {
    pregunta: '¿Cuál de estas subpruebas suma en dos áreas a la vez?',
    opciones: [
      si(
        'Laberintos',
        'Atravesar va a la orbitomedial. El camino sin salida y el tiempo, a la dorsolateral.',
      ),
      no('Torre de Hanoi', 'Todas sus puntuaciones van a la dorsolateral.'),
      no('Juego de cartas', 'Sus dos puntuaciones van a la orbitomedial.'),
      no('Metamemoria', 'Sus dos puntuaciones van a la prefrontal anterior.'),
    ],
    pantalla: 'tres-areas',
    fuente: HOJA_DE_RESUMEN,
  },
  'general.arrastra': {
    pregunta: 'Clasificación de cartas sale mal y bajan dos áreas. ¿Son dos indicios?',
    opciones: [
      si(
        'No: es la misma tarea contada en dos sitios',
        'Un mal momento en ella baja las dos. Busca otras subpruebas que apunten a lo mismo.',
      ),
      no(
        'Sí: cada área se calcula por su cuenta',
        'Se calculan por separado, pero las dos beben de la misma tarea.',
      ),
      no(
        'Sí, si las dos quedan por debajo de 85',
        'El nivel no cambia el origen: sigue siendo una sola tarea.',
      ),
    ],
    pantalla: 'tres-areas',
    fuente: NOTA_DIDACTICA,
  },
  'general.por-que-falla': {
    pregunta: 'Falla en Torre de Hanoi, y también en Stroop y en Laberintos. ¿Qué piensas antes de «planeación»?',
    opciones: [
      si(
        'Que quizá no frena sus impulsos, que es más básico',
        'En la tabla 2-1 inhibir y seguir reglas son la base. Sin eso, la planeación no llega a verse.',
      ),
      no(
        'Que la planeación está tan mal que arrastra a las demás',
        'La tabla 2-1 va al revés: lo complejo se apoya en lo básico.',
      ),
      no(
        'Que son tres dificultades sin relación',
        'Puede ser, pero antes prueba la explicación más simple: una sola dificultad debajo de las tres.',
      ),
    ],
    pantalla: 'mapa',
    fuente: seccion(2, 'Mapa conceptual'),
  },
  'general.muestra': {
    pregunta: 'Evalúas a alguien en Perú. ¿Qué cautela pide la muestra del manual?',
    opciones: [
      si(
        'Que no se eligió para representar a nadie más',
        'Son 450 personas reunidas por conveniencia. Dilo en el informe: indica con quién se compara.',
      ),
      no(
        'Ninguna: la batería se usa en muchos países',
        'Que una tarea se use en todas partes no hace que sus normas sirvan en todas partes.',
      ),
      no(
        'Que no se puede calificar sin normas locales',
        'Se puede calificar. Lo que no se puede es callar de dónde salen las normas.',
      ),
    ],
    pantalla: 'muestra',
    fuente: seccion(3, 'Características de la muestra'),
  },
  'general.acuerdo': {
    pregunta: 'El manual informa un acuerdo de .80 entre aplicadores. ¿Qué te dice?',
    opciones: [
      si(
        'Que dos personas que siguen el manual califican parecido',
        'Eso es la concordancia entre aplicadores. Depende de que las dos cuenten igual.',
      ),
      no(
        'Que acierta con el 80 % de las personas',
        'Eso sería exactitud al clasificar. El manual da otras cifras para eso: 85 y 90 %.',
      ),
      no(
        'Que al repetirla sacaría lo mismo',
        'Eso es estabilidad en el tiempo, y el manual no la informa.',
      ),
      no(
        'Que el resultado puede variar un 20 %',
        'Eso pediría el error estándar de medida, y el manual no lo da.',
      ),
    ],
    pantalla: 'confiabilidad',
    cita: 'teoria.acuerdo',
  },
  'general.uno-de-tres': {
    pregunta:
      'Una prueba acierta con el 90 %. De 1000 personas, 50 tienen demencia. Alguien sale bajo. ¿Qué es más probable?',
    opciones: [
      si(
        'Que no la tenga',
        'Salen bajas 45 con demencia y 95 sin ella. Entre las bajas, solo una de cada tres la tiene.',
      ),
      no(
        'Que la tenga, con un 90 % de probabilidad',
        'El 90 % es de quienes la tienen, cuántas salen bajas. No de quienes salen bajas, cuántas la tienen.',
      ),
      no(
        'Lo mismo una cosa que la otra',
        'Son 45 frente a 95. Lo que buscas es poco frecuente, y eso pesa.',
      ),
    ],
    pantalla: 'validez',
    fuente: NOTA_DIDACTICA,
  },
  'general.quince-anos': {
    pregunta: 'Tiene 15 años y 9 de escolaridad. ¿Qué necesitas para elegir sus tablas?',
    opciones: [
      si('Solo la edad', 'La escolaridad separa los grupos desde los 16 años.'),
      no('La edad y la escolaridad', 'Eso hace falta desde los 16. Hasta los 15 manda la edad.'),
      no('La edad y el sexo', 'Ninguna tabla de la batería distingue por sexo.'),
    ],
    pantalla: 'grupos',
    cita: 'teoria.escolaridad',
  },
  'general.sin-grupo': {
    pregunta: 'Tiene 60 años y 6 de escolaridad. ¿Con qué grupo la comparas?',
    opciones: [
      si(
        'Con ninguno: se registra, pero no se normaliza',
        'De los 56 en adelante solo hay normas con 10 o más años de escolaridad.',
      ),
      no(
        'Con el de 31 a 55 y escolaridad de 4 a 9',
        'Es el más parecido, pero no es el suyo. Daría un número con aspecto de resultado.',
      ),
      no(
        'Con el de 56 a 65',
        'Sus normas son de personas con 10 o más años de escolaridad: le cargarías los años que no estudió.',
      ),
    ],
    pantalla: 'grupos',
    cita: 'teoria.dos-rangos',
  },
  'general.falta-una': {
    pregunta: 'No quiso hacer Refranes, que le correspondía. ¿Cómo sumas esa área?',
    opciones: [
      no('Con un 0 en Refranes', '«No lo hizo» no es «lo hizo mal». El cero es un resultado.'),
      no(
        'Con el promedio de las demás',
        'El manual no da ninguna regla para completar lo que falta.',
      ),
      si(
        NO_LO_INDICA,
        'Pide escribir 999, y no dice cómo sumar después. Aquí el área queda incompleta: sin normalizada y sin total.',
      ),
    ],
    pantalla: 'a-quien',
    cita: 'teoria.999',
  },
  'general.codigo-cinco': {
    pregunta: 'En errores de camino sin salida, 0 errores tiene código 5. ¿Qué indica un 5?',
    opciones: [
      si('Lo mejor, en cualquier puntuación', 'Para eso se codifica: el 5 siempre es lo mejor y el 1, lo peor.'),
      no(
        'Muchos errores',
        'Es al revés. El código no cuenta errores: los traduce a una escala común.',
      ),
      no(
        'Lo mejor en aciertos y lo peor en errores',
        'Si dependiera de la puntuación, los códigos no se podrían sumar.',
      ),
    ],
    pantalla: 'camino',
    fuente: { obra: 'manual', capitulo: 'A', seccion: 'tablas A-1 a A-9' },
  },
  'general.sin-codificar': {
    pregunta: '¿Cuál de estas puntuaciones se suma tal cual, sin código?',
    opciones: [
      si('Aciertos de Stroop A', 'Como casi todos los aciertos, entra en la suma con su valor natural.'),
      no('Aciertos de Fluidez verbal', 'Son la excepción entre los aciertos: estos sí se codifican.'),
      no('Errores Stroop de Stroop A', 'Los errores siempre se codifican.'),
      no('Movimientos de Torre de Hanoi', 'Los movimientos se codifican, igual que los tiempos.'),
    ],
    pantalla: 'camino',
    cita: 'general.directas',
  },
  'general.promedio-de-areas': {
    pregunta: 'Las tres áreas dan 85, 90 y 58. ¿Cuánto da el total de la batería?',
    opciones: [
      si(
        'Con eso no se puede saber',
        'Hay que sumar las naturales y buscar esa suma en su columna. En el caso del manual sale 57, menos que las tres.',
      ),
      no('78, el promedio', 'Las normalizadas no se promedian: se suman las naturales y se busca esa suma.'),
      no('58, la más baja', 'Ningún área decide por las otras: el total tiene su propia columna.'),
    ],
    pantalla: 'camino',
    cita: 'teoria.suma',
  },
  'general.medio-exacto': {
    pregunta: 'El tiempo promedio de Laberintos da 41.5. ¿Qué anotas?',
    opciones: [
      no('42', 'Es la costumbre, pero el manual solo sube lo que pasa de 0.5.'),
      no('41', 'El manual solo baja lo que no llega a 0.5.'),
      si(
        NO_LO_INDICA,
        'Dice qué hacer por debajo y por encima de 0.5, no con el 0.5 exacto. Aquí lo decides tú, y queda registrado.',
      ),
    ],
    pantalla: 'redondeo',
    cita: 'general.redondeo',
  },
  'general.ochenta-y-cinco': {
    pregunta: '¿Qué significa una puntuación normalizada de 85?',
    opciones: [
      si(
        'Que está una desviación estándar por debajo de la media de su grupo',
        'La media es 100 y la desviación, 15.',
      ),
      no('Que acertó el 85 %', 'No es un porcentaje de aciertos: mide a qué distancia está de su grupo.'),
      no(
        'Que supera al 85 % de su grupo',
        'Está por debajo de la media: supera a menos de la mitad.',
      ),
    ],
    pantalla: 'escala',
    cita: 'teoria.normalizadas',
  },
  'general.ochenta-y-cuatro': {
    pregunta: 'Un área da 84. ¿Qué nivel le corresponde?',
    opciones: [
      si(
        'Alteración leve-moderada',
        'Va de 70 a 84. Escribe también el número: está a un punto del nivel normal.',
      ),
      no('Normal', 'El nivel normal empieza en 85.'),
      no('Alteración severa', 'Ese nivel es de 69 o menos.'),
    ],
    pantalla: 'escala',
    fuente: seccion(4, 'Cálculo de puntuaciones normalizadas'),
  },
  'general.un-refran': {
    pregunta: 'La prefrontal anterior pasó de 90 a 83 en unos meses. ¿Qué miras primero?',
    opciones: [
      si(
        'Cuántos puntos naturales hay detrás',
        'En algunos grupos es uno solo: un refrán. Es el área más sensible de la batería.',
      ),
      no(
        'Qué empeoró en la persona',
        'Aún no sabes si empeoró algo. Un cambio así cabe en la práctica o en el error de medida.',
      ),
      no(
        'Que cambió de nivel, y escribirlo así',
        'El nivel cambió de nombre por un punto natural. Contarlo así lo hace parecer más grande.',
      ),
    ],
    pantalla: 'sensibilidad',
    fuente: NOTA_DIDACTICA,
  },
  'general.una-baja': {
    pregunta: 'En el perfil, una puntuación da 5 y las otras 44, entre 8 y 12. ¿Qué dices?',
    opciones: [
      si(
        'Poco: entre 45 puntuaciones, alguna baja es lo esperable',
        'Busca varias que apunten al mismo proceso. Una sola dice poco.',
      ),
      no(
        'Que ese proceso está alterado',
        'El nivel de una sola puntuación no describe un proceso. Mira si otras lo acompañan.',
      ),
      no(
        'Que la calificaste mal',
        'Conviene revisarla, pero una baja suelta no prueba un error tuyo.',
      ),
    ],
    pantalla: 'perfil',
    fuente: NOTA_DIDACTICA,
  },
  'general.sin-limite': {
    pregunta: '¿Cuál de estas subpruebas no tiene límite de tiempo?',
    opciones: [
      si('Ordenamiento alfabético', 'Se limita por ensayos: cinco por lista.'),
      no('Señalamiento autodirigido', 'Se suspende a los 5 minutos.'),
      no('Selección de refranes', 'Se suspende a los 5 minutos.'),
      no('Clasificaciones semánticas', 'Dura 5 minutos completos.'),
    ],
    pantalla: 'tiempo',
    cita: 'ordenamiento.sin-limite',
  },
  'general.mas-es-mejor': {
    pregunta: '¿En cuál de estas un número más alto es mejor resultado?',
    opciones: [
      si('Secuencia máxima de Memoria visoespacial', 'Es el nivel más alto que logra: de 0 a 4.'),
      no(
        'Número de ensayo de Ordenamiento alfabético',
        'Lograrlo en el primero es lo mejor. El 0 es la excepción: no lo logró.',
      ),
      no('Movimientos de Torre de Hanoi', 'Cuantos menos, mejor: el mínimo es la solución más corta.'),
      no('Omisiones de Señalamiento autodirigido', 'Son las figuras que dejó sin señalar.'),
    ],
    pantalla: 'camino',
    fuente: { obra: 'manual', capitulo: 'A', seccion: 'tablas A-1 a A-9' },
  },
} as const satisfies Preguntas
