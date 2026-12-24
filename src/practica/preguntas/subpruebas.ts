import { no, NO_LO_INDICA, si } from '../guion'
import type { Preguntas } from './tipos'

/** Dos o más por subprueba. Las que llevan una regla cuentan también en «Para repetir». */
export const PREGUNTAS_DE_SUBPRUEBA = {
  'laberintos.un-tercio': {
    pregunta: 'Entra en un camino sin salida, recorre un tercio y regresa. ¿Qué anotas?',
    opciones: [
      si('Nada', 'Solo cuenta si recorre más de la mitad de ese camino.'),
      no('Un error de camino sin salida', 'Le faltó pasar de la mitad.'),
      no('Un error de atravesar', 'No cruzó ninguna pared.', 'laberintos.atraviesa'),
    ],
    regla: 'laberintos.mitad',
  },
  'laberintos.promedio': {
    pregunta: 'Tarda 20, 30, 40 y 50 segundos, y suspendes el quinto. ¿Qué tiempo pasa a la hoja de resumen?',
    opciones: [
      si('35', 'Es el promedio de los cuatro que resolvió: 140 ÷ 4.'),
      no('140', 'Es la suma. Los errores se suman; el tiempo se promedia.', 'laberintos.promedio'),
      no('28', 'Es 140 ÷ 5. El laberinto suspendido no cuenta: solo resolvió cuatro.'),
      no('76', 'Contaste el suspendido con su límite de 240. Solo entran los resueltos.'),
    ],
    regla: 'laberintos.resueltos',
  },
  'senalamiento.omisiones': {
    pregunta: 'Hizo 16 señalamientos y dos fueron repetidos. ¿Cuántas omisiones hay?',
    opciones: [
      si('11', 'Son 25 figuras menos las 14 distintas que señaló.'),
      no('9', 'Es 25 − 16. Repetir una figura no cubre otra.'),
      no('2', 'Esas son las perseveraciones.', 'senalamiento.perseveracion'),
    ],
    regla: 'senalamiento.omisiones',
  },
  'senalamiento.en-voz-alta': {
    pregunta: 'Mientras señala va diciendo «casa, avión, pera…». ¿Qué haces?',
    opciones: [
      si(
        'Procurar que no las nombre',
        'Oírse le ayuda a recordarlas, y la tarea dejaría de ser visual. El manual no da las palabras para decírselo.',
      ),
      no('Dejar que siga: así se concentra', 'Justo por eso no: se apoya en la voz para recordar.'),
      no('Contar un error por cada figura nombrada', 'Nombrar no es ningún tipo de error de esta tarea.'),
    ],
    regla: 'senalamiento.no-verbalizar',
  },
  'ordenamiento.tercer-ensayo': {
    pregunta: 'Falla los ensayos 1 y 2, y en el 3 dice toda la lista en orden. ¿Qué puntuación tiene?',
    opciones: [
      si('3', 'La puntuación es el número del ensayo en que la logra.'),
      no('1', 'No cuentas listas logradas, sino en qué ensayo la logró.'),
      no('2', 'Esos son los ensayos fallidos.'),
      no('0', 'El 0 es para quien no la logra en cinco ensayos.'),
    ],
    regla: 'ordenamiento.ensayo',
  },
  'ordenamiento.repetir-lista': {
    pregunta: 'Lees la lista y te pide que se la repitas. ¿Dónde anotas lo que diga después?',
    opciones: [
      si(
        'En el ensayo siguiente',
        'Volver a leerla gasta un ensayo: el primero queda en blanco.',
      ),
      no('En el mismo ensayo', 'La oyó dos veces: ya no es el mismo ensayo.'),
      no('En ninguno: no se puede repetir', 'Sí se puede. Lo que cambia es dónde se anota.'),
    ],
    regla: 'ordenamiento.en-blanco',
  },
  'ordenamiento.otra-vez': {
    pregunta: 'En el ensayo 1 dice «uva», que es de la lista, y en el 2 vuelve a decirla. ¿Qué cuentas?',
    opciones: [
      si(
        'Nada: en cada ensayo tiene que decirla',
        'Solo persevera si repite una palabra en el mismo ensayo, o si vuelve una ajena.',
      ),
      no('Una perseveración', 'Lo sería dentro de un mismo ensayo, o si «uva» no fuera de la lista.'),
      no('Una intrusión', 'La palabra es de la lista.', 'ordenamiento.intrusion'),
    ],
    regla: 'ordenamiento.perseveracion',
  },
  'resta.cuantos-aciertos': {
    pregunta: '40 − 3: dice 37, 34, 30, 27, 24. ¿Cuántos aciertos hay?',
    opciones: [
      si('4', 'Solo falla el 30. Desde ahí vuelve a restar bien: 27 es 30 − 3, y 24 es 27 − 3.'),
      no('2', 'Los comparaste con la serie ideal. Cada respuesta se compara con la anterior.'),
      no('5', 'El 30 es un error: 34 − 3 es 31.'),
    ],
    regla: 'resta.anterior',
  },
  'resta.casillas-vacias': {
    pregunta: 'Llega a 10 respuestas y se acaba el tiempo. ¿Qué haces con las casillas que quedan?',
    opciones: [
      si('Dejarlas vacías: no son errores', 'Solo es error una respuesta que dio y no correspondía.'),
      no('Contarlas como errores', 'No dijo nada en ellas. Ya cuentan de otro modo: son aciertos que no tiene.'),
      no('Rellenarlas con la serie correcta', 'La hoja recoge lo que dijo, no lo que pudo decir.', 'resta.registro'),
    ],
    regla: 'resta.vacias',
  },
  'suma.primera-casilla': {
    pregunta: 'Empieza: «uno, seis, once». ¿Qué va en la primera casilla?',
    opciones: [
      si('6', 'El «uno» es el punto de partida y no se registra.'),
      no('1', 'Es el número de partida. Si lo escribes, te faltará sitio para la última respuesta.'),
      no('5', 'Es lo que suma cada vez, no lo que dijo.', 'suma.registro'),
    ],
    regla: 'suma.inicio',
  },
  'suma.sin-aviso': {
    pregunta: 'Dice 101 y sigue: 106, 111… ¿Qué se te olvidó?',
    opciones: [
      si('Decirle que pare en la respuesta 20', 'La consigna promete «yo le diré cuándo parar».'),
      no('Nada: se detiene al cumplirse el tiempo', 'El tiempo es un límite. Las casillas acaban antes, en la 20.'),
      no('Explicarle en la consigna que acaba en 101', 'La consigna no lo dice, y adelantarlo le ayudaría.', 'suma.consigna'),
    ],
    regla: 'suma.parar',
  },
  'cartas.diez-salteados': {
    pregunta: 'Lleva diez aciertos con tres errores entre medias. ¿Qué haces?',
    opciones: [
      si('Cambiar de criterio, sin decírselo', 'Cuentan diez aciertos, sean seguidos o no.'),
      no('Esperar a que haga diez seguidos', 'El manual dice «de forma continua o interrumpida».'),
      no('Cambiar de criterio y avisarle', 'No se avisa: tiene que descubrirlo.', 'cartas.no-avisar'),
    ],
    regla: 'cartas.cambio',
  },
  'cartas.color-y-numero': {
    pregunta: 'La carta coincide con la de la mesa en color y en número. El criterio es color. ¿Qué marcas?',
    opciones: [
      si('C y N', 'Se marca todo lo que coincide. Sin la N no podrías ver después una perseveración.'),
      no('Solo C, que es el criterio', 'Pierdes la otra coincidencia, que puede explicar un error posterior.'),
      no('O, porque hay duda', 'La O es para cuando no coincide en nada.', 'cartas.otro'),
    ],
    regla: 'cartas.coincidencias',
  },
  'cartas.dos-otros': {
    pregunta: 'Pone dos cartas seguidas que no coinciden en nada. ¿Es una perseveración?',
    opciones: [
      si('No: son dos errores', '«Otro» no es un criterio, así que no hay criterio que repetir.'),
      no('Sí: repite la misma equivocación', 'Perseverar es repetir un criterio equivocado, y aquí no hay ninguno.'),
      no(
        'Sí, pero diferida',
        'La diferida también pide un criterio equivocado, y de antes del ensayo inmediato.',
        'cartas.diferida',
      ),
    ],
    regla: 'cartas.otro',
  },
  'cartas.dos-aciertos': {
    pregunta: 'Acierta dos seguidas y falla con otro criterio. ¿Es un error de mantenimiento?',
    opciones: [
      si('No: hacen falta tres aciertos seguidos', 'Con dos no se puede decir que ya había encontrado el criterio.'),
      no('Sí: abandonó el criterio correcto', 'Lo abandonó, pero antes tenía que sostenerlo tres veces como mínimo.'),
      no('Sí, si después vuelve al correcto', 'Lo que decide es la racha anterior, no lo que hace después.'),
    ],
    regla: 'cartas.mantenimiento',
  },
  'semanticas.cual-funcional': {
    pregunta: '¿Cuál de estas categorías es funcional?',
    opciones: [
      si('«Son peligrosos»', 'Describe una propiedad activa. Es un ejemplo del propio manual.'),
      no('«Tienen cuatro patas»', 'Es una característica física: concreta.', 'semanticas.concreta'),
      no('«Domésticos»', 'Nombra una clase: abstracta.', 'semanticas.abstracta'),
      no('«Son grandes»', 'Es lo que se ve: concreta.', 'semanticas.concreta'),
    ],
    regla: 'semanticas.funcional',
  },
  'semanticas.solo-uno': {
    pregunta: 'Dice «mamíferos» y solo señala el caballo. ¿Cuántos puntos da?',
    opciones: [
      si('0', 'Con menos de dos figuras, la categoría no cuenta.'),
      no('3', 'Es abstracta, pero le falta una figura para contar.'),
      no('1', 'Un punto vale una concreta. Y esta no llega a contar.'),
    ],
    regla: 'semanticas.dos',
  },
  'semanticas.promedio': {
    pregunta: 'Hizo 2 concretas con 4 animales cada una y 1 abstracta con 10. ¿Cuál es el promedio total?',
    opciones: [
      si('6', 'Son 18 animales entre 3 categorías.'),
      no('7', 'Promediaste los promedios, 4 y 10. No pesan lo mismo: hay dos concretas y una abstracta.'),
      no('18', 'Es el total de animales. Falta dividirlo entre las categorías.'),
    ],
    regla: 'semanticas.promedio',
  },
  'stroop-a.sin-subrayar': {
    pregunta: 'La palabra no está subrayada y la persona dice el color de la tinta. ¿Qué anotas?',
    opciones: [
      si('Un error no Stroop', 'Tenía que leerla. Al resumen pasan los errores Stroop, así que van aparte.'),
      no('Un error Stroop', 'Ese es el de las palabras subrayadas: leer en vez de decir el color.', 'stroop-a.stroop'),
      no('Un acierto: dijo bien el color', 'El color solo se pide en las subrayadas.'),
    ],
    regla: 'stroop-a.no-stroop',
  },
  'stroop-a.ochenta-y-seis': {
    pregunta: 'Te salen 80 aciertos y 6 errores. ¿Qué haces?',
    opciones: [
      si('Volver a contar', 'Suman 86, y en la lámina hay 84 palabras.'),
      no('Anotarlos así', 'No puede haber más respuestas calificadas que palabras.'),
      no('Restar los errores: 74 aciertos', 'No se restan: cada cosa va en su casilla.'),
    ],
    regla: 'stroop-a.aciertos',
  },
  'fluidez.jugar-a-la-pelota': {
    pregunta: '«Jugar a la pelota»: lo dice una niña de 8 años y lo dice alguien de 20. ¿Qué cuentas?',
    opciones: [
      si(
        'A los 8, un acierto. A los 20, el manual no lo indica',
        'La regla de aceptar verbos en contexto está escrita para los 6 a 9 años.',
      ),
      no('Un acierto en los dos casos', 'Es razonable, pero el manual solo lo dice hasta los 9 años.'),
      no('Una intrusión en los dos casos', 'A los 8 es un acierto, y a los 20 el manual no dice que sea un error.'),
    ],
    regla: 'fluidez.contexto',
  },
  'fluidez.palotes': {
    pregunta: 'Va muy rápido. ¿Puedes hacer palotes y olvidarte de las palabras?',
    opciones: [
      si('No: hay que escribir lo que dice', 'Sin las palabras no verás las repeticiones ni lo que no es un verbo.'),
      no('Sí, si solo te interesan los aciertos', 'Para saber cuáles son aciertos necesitas las palabras.'),
      no('Sí, si después le preguntas qué dijo', 'No lo recordará igual, y la tarea ya terminó.'),
    ],
    regla: 'fluidez.registro',
  },
  'juego.bajo-cero': {
    pregunta: 'Reúne 24 puntos y los castigos le quitan 31. ¿Qué puntuación anotas?',
    opciones: [
      si('−7', 'Puede ser negativa. El signo se conserva.'),
      no('0', 'Haber perdido puntos no es lo mismo que quedar en cero.'),
      no('7', 'Falta el signo: perdió más de lo que ganó.'),
    ],
    regla: 'juego.total',
  },
  'juego.quince-de-treinta': {
    pregunta: 'Tomó 30 cartas: 6 de 4 y 9 de 5. ¿Cuál es el porcentaje de riesgo?',
    opciones: [
      si('50 %', 'Son 15 cartas de riesgo entre 30.'),
      no('30 %', 'Contaste solo las de 5. Las de 4 también son de riesgo.'),
      no('28 %', 'Dividiste entre las 54 casillas. Se divide entre las cartas que tomó.'),
    ],
    regla: 'juego.riesgo',
  },
  'juego.castigo-en-silencio': {
    pregunta: 'Sale un castigo de 8. ¿Qué haces con la carta?',
    opciones: [
      si('Mostrarla y decir en voz alta el castigo', 'Las dos cosas a la vez.'),
      no('Mostrarla sin decir nada', 'Hay que decirlo: así no depende de que lea la carta.'),
      no('Anotarla y no mostrársela', 'Tiene que saber lo que perdió: de eso aprende a elegir.'),
    ],
    regla: 'juego.voz-alta',
  },
  'refranes.tres-y-dos': {
    pregunta: 'Tiene tres respuestas correctas y dos cercanas. ¿Cuántos aciertos anotas?',
    opciones: [
      si('4', 'Tres puntos y dos medios puntos.'),
      no('5', 'La cercana vale medio punto, no uno.'),
      no('3', 'Las cercanas también suman: medio punto cada una.'),
    ],
    regla: 'refranes.cercanas',
  },
  'refranes.segundo': {
    pregunta: 'En el segundo refrán elige la b. ¿Cuánto vale?',
    opciones: [
      si('0', 'Ese refrán no tiene respuesta cercana: solo puntúa la c.'),
      no('0.5', 'Es lo habitual en otros refranes. Este no tiene cercana.'),
      no('1', 'La correcta es la c.', 'refranes.correctas'),
    ],
    regla: 'refranes.sin-cercana',
  },
  'hanoi.va-y-vuelve': {
    pregunta: 'Mueve un disco a otro poste, lo piensa y lo devuelve. ¿Cuántos movimientos cuentas?',
    opciones: [
      si('2', 'Cada paso de un poste a otro cuenta, también los que regresan.'),
      no('0', 'Quedó como estaba, pero hizo dos movimientos.'),
      no('1', 'Contaste la ida. La vuelta también es un movimiento.'),
    ],
    regla: 'hanoi.movimientos',
  },
  'hanoi.dos-en-la-mano': {
    pregunta: 'Pasa tres discos juntos al otro poste, en su orden. ¿Qué error anotas?',
    opciones: [
      si('Un error tipo 1', 'Es uno cada vez que mueve más de un disco, lleve los que lleve.'),
      no('Tres errores tipo 1', 'Se cuenta la acción, no los discos.'),
      no('Un error tipo 2', 'Ese es poner un disco sobre otro más pequeño, y quedaron en orden.', 'hanoi.tipo-2'),
    ],
    regla: 'hanoi.tipo-1',
  },
  'metamemoria.no-se-compensan': {
    pregunta: 'Predice 5, 7, 8, 9 y 9. Recuerda 6, 7, 7, 9 y 9. ¿Qué anotas?',
    opciones: [
      si('1 positivo y 1 negativo', 'En el primero predijo de menos y en el tercero, de más. Van por separado.'),
      no('0: se compensan', 'Sobrestimarse y subestimarse son errores distintos. No se restan entre sí.'),
      no('2 positivos', 'En el primero predijo menos de lo que recordó: es negativo.', 'metamemoria.negativos'),
    ],
    regla: 'metamemoria.positivos',
  },
  'metamemoria.ajena-que-vuelve': {
    pregunta: 'Dice «perro», que no está en la lista, en el ensayo 2 y también en el 3. ¿Qué cuentas?',
    opciones: [
      si('Una intrusión y una perseveración', 'La primera vez es intrusión. Las siguientes, perseveración.'),
      no('Dos intrusiones', 'Es la misma palabra: la segunda vez persevera.'),
      no('Una intrusión: la segunda no cuenta', 'Cuenta, como perseveración.', 'metamemoria.perseveracion'),
    ],
    regla: 'metamemoria.intrusion',
  },
  'visoespacial.acierta-el-segundo': {
    pregunta: 'Falla el primer ensayo del nivel 2 y acierta el segundo. ¿Qué haces?',
    opciones: [
      si('Pasar al nivel 3', 'Basta con acertar uno de los dos ensayos.'),
      no('Terminar la prueba', 'Se termina si falla los dos ensayos de un nivel.', 'visoespacial.termina'),
      no('Repetir el nivel 2', 'Ya lo logró, y solo hay dos ensayos por nivel.'),
    ],
    regla: 'visoespacial.segundo-ensayo',
  },
  'visoespacial.cambia-dos': {
    pregunta: 'La secuencia es casa, pera, martillo. Señala casa, martillo, pera. ¿Cuántos errores de orden?',
    opciones: [
      si('2', 'Pera y martillo quedan con un número distinto del impreso.'),
      no('1', 'Es un solo cambio, pero se cuenta cada figura fuera de su lugar.'),
      no('0: están las tres', 'No sobra ninguna, pero dos no van en su lugar.'),
    ],
    regla: 'visoespacial.orden',
  },
  'stroop-b.columna-de-leer': {
    pregunta: 'En una columna de «leer», dice el color en vez de la palabra. ¿Qué anotas?',
    opciones: [
      si('Un error no Stroop', 'En esa columna solo había que leer.'),
      no('Un error Stroop', 'Ese es no decir el color donde sí lo pediste.', 'stroop-b.stroop'),
      no('Nada: el color era correcto', 'Fuera de las columnas de «color», decirlo es un error.'),
    ],
    regla: 'stroop-b.no-stroop',
  },
  'stroop-b.aviso-tarde': {
    pregunta: 'Dices «color» cuando ya leyó la primera palabra de la columna. ¿De quién es el error?',
    opciones: [
      si('Tuyo: el aviso va antes de que empiece', 'Señalas la columna y dices «leer» o «color» antes de cada una.'),
      no('De la persona: debía saber que tocaba', 'La consigna le promete que tú se lo dirás.'),
      no(NO_LO_INDICA, 'Sí lo indica: el aviso se da antes de cada columna.'),
    ],
    regla: 'stroop-b.indicar',
  },
} as const satisfies Preguntas
