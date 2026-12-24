# CLAUDE.md

Plataforma web privada para que una sola persona aprenda a aplicar, practicar, calificar e interpretar la BANFE-2. Todo en español: interfaz, código, comentarios y commits.

- `docs/especificacion.md`: el encargo original, completo. Léelo antes de empezar cada fase.
- `docs/plan.md`: el plan aprobado, con las dudas, las contradicciones y las fuentes.
- Si algo choca, manda este archivo: recoge las decisiones posteriores.

## Estado

| Fase | Estado |
|---|---|
| 0. Plan | Aprobada |
| 1. Repositorio privado y Vercel protegido, con página vacía | Aprobada |
| 2. Motor y pruebas | Aprobada |
| 3. Modo rápido, Resultados y lanzador de Windows | Aprobada |
| 4. Aprender y Practicar, muestra: Laberintos y Cartas | Aprobada |
| 5. Aprender y Practicar: las otras 13, la teoría de los capítulos 1 a 4 y las notas didácticas | Aprobada |
| 6. Registro detallado en las evaluaciones | Aprobada |
| 7. Tarjetas, preguntas, laboratorio de calificación y simulacro completo | Aprobada |
| 8. Aplicar | Terminada |
| 9. Interpretación e informe | Terminada |
| 10. Cierre | Descartada |

**El proyecto termina en la fase 9 por decisión del usuario.** No quiso la fase 10 (instalarla para usarla sin internet, guía de una página y repaso final de accesibilidad) ni copia de seguridad. No las propongas de nuevo ni las hagas por tu cuenta.

Las fases 8 y 9 se cerraron sin la última ronda de comprobaciones, también a pedido suyo. **El informe (`src/informe/`, `src/pantallas/informe/`) no tiene pruebas propias y nadie lo ha recorrido en un navegador.** Si vuelves a tocarlo, empieza por ahí. Las reglas de interpretación sí tienen pruebas.

## Cómo trabajar

- Quien usa la aplicación estudia psicología y es también profesional del diseño gráfico y técnico en informática. Usa Windows. Explicaciones técnicas breves y correcciones francas si pide algo que está mal.
- Un cambio a la vez. Al terminarlo, explica cómo verlo funcionando y espera su revisión.
- **Nunca inventes** un baremo, una regla, una consigna ni una interpretación. Si el material no lo dice, escribe «el manual no lo indica» y pregunta.
- Una fase está terminada cuando sus pruebas pasan, la abriste en el navegador, la consola no tiene errores, está publicada con la protección comprobada (desde la fase 3) y dijiste con claridad qué falta o qué no pudiste comprobar.
- No agregues dependencias fuera de las del plan sin preguntar.

## Materiales

La carpeta `material/` guarda los originales. No está en git: si falta y la necesitas, pide que la adjunten de nuevo. No modifiques sus archivos.

- `banfe2_datos.json` es la **única fuente para los cálculos**. No vuelvas a extraer baremos de los Word ni los reproduzcas de memoria o desde internet. Huella SHA-256: `c179ec9c57dac2c7b1334095a30e1c7253a9caef2964b57cc112cc22e11d1c74`.
- El manual es la fuente de la teoría, las consignas y las reglas; incluye sus comentarios al margen. El protocolo es el modelo de los formularios. Los perfiles son el modelo visual del perfil.

Estructura del JSON: `grupos[]` (11) con `edad`, `escolaridad` (null en menores de 16), `sumandos`, `tablaA`, `tablaB` y `perfil`.
- `sumandos.OM | PFA | DL`: `codificadas` (pasan por la tabla A) y `naturales_directas` (se suman tal cual).
- `tablaA[variable]`: rangos para los códigos 1 a 5. `null` = ese código no existe. `max: null` = sin límite superior.
- `tablaB.OM | PFA | DL | TOTAL`: pares `[natural, normalizada]`. `perfil[variable]`: normalizada (1 a 19) → rango natural.
- `erratas[]`, `juego_cartas`, `caso_manual` y `casos_prueba` (33).

## Motor de calificación

TypeScript puro en `src/motor/`, sin interfaz, y con pruebas antes que cualquier pantalla. Las pantallas importan solo de `src/motor/index.ts`: `calificar()` devuelve el resultado, los avisos y las decisiones pendientes; `cadenaDe()`, de dónde sale cada número. Las reglas del modo detallado van en `src/motor/subpruebas/`, una por subprueba.

1. **Grupo** según edad y, desde los 16 años, escolaridad. La edad se calcula en años cumplidos a la fecha de evaluación.
2. **Codificar** cada variable de `codificadas` con la tabla A.
3. **Sumar por área:** códigos + naturales directas.
4. **Total** = OM + PFA + DL, en puntuación natural.
5. **Normalizar** los cuatro totales con la tabla B (media 100, DE 15). El total no es el promedio de las áreas.
6. **Clasificar:** ≥116 normal alto · 85-115 normal · 70-84 alteración leve-moderada · ≤69 alteración severa.
7. **Perfil** (media 10, DE 3): 14-19 normal alto · 7-13 normal · 4-6 leve-moderada · 1-3 severa. Si el valor cae en más de una celda, muestra el intervalo.

**Casos límite**
- Sin baremo: menores de 6 o mayores de 80 años; de 16 a 55 con menos de 4 años de escolaridad; de 56 en adelante con menos de 10; más de 24 de escolaridad. Se registra, no se normaliza y se explica el motivo. Nunca se usa el grupo más cercano.
- Subprueba que no corresponde al grupo: ni se pide ni se suma. Manda la lista de `sumandos`.
- Subprueba que corresponde pero falta: el área queda «incompleta», sin normalizada ni total. No hay prorrateo. «No aplicada» y cero son cosas distintas; el 999 del manual se guarda como «no aplicada».
- Ordenamiento no logrado en cinco ensayos: natural 0 y código 0.
- Total fuera de la tabla B: «por debajo de X» o «por encima de X», sin extrapolar.
- Puntuación negativa en el juego de cartas: válida, pero sin código. Decide el usuario.
- Redondeo: menor de 0.5 baja, mayor sube. Con 0.5 exacto decide el usuario (refranes, tiempo de laberintos, promedio de animales y % de riesgo).
- Hanoi: con 3 discos el mínimo es 7; con 4, 15 (2⁴−1), aunque el manual diga 14. Avisa si se ingresa 14.
- Tiempo por encima del límite de aplicación: avisa, no bloquea. En 11 celdas de la tabla A el código 1 empieza después del límite.

**Decisiones pendientes.** Erratas, valores sin código, negativos, 0.5 exacto y todo lo que «el manual no indica» usan el mismo mecanismo: valor impreso, propuesta si existe, motivo y elección del usuario. Sin elección, el resultado no se cierra. La elección se guarda en la evaluación y aparece en el informe.
- Nunca corrijas en silencio. Si `propuesto` es null, no sugieras ninguno.
- Nueve valores posibles sin código no están en `erratas`. Van en `src/datos/erratas-adicionales.json`:
  - Con propuesta (código del extremo vecino): Fluidez ≥20 en 12-13 → 5; riesgo 0 % en 16-30 con escolaridad 10-24 y en 66-80 → 5; en 66-80, perseveraciones de cartas 0 → 5, perseveraciones visoespaciales ≥5 → 1 y errores de orden ≥10 → 1.
  - Sin propuesta: en 66-80, un 0 en puntuación del juego, abstractas o total de categorías.

**Decidido al escribir el motor y aprobado con la fase 2:**
- Un solo criterio para 0.5 exacto en toda la evaluación: subir en una puntuación y bajar en otra la sesgaría.
- La elección se guarda con el valor que la provocó. Si la puntuación cambia, se pregunta de nuevo.
- Una errata que da el mismo resultado con las dos lecturas avisa, pero no pide elegir: total 352 en 12-13 y dorsolateral 136 en 31-55 con escolaridad 10-24.
- Si una errata del perfil deja el valor en dos celdas, se muestra el intervalo con su aviso.
- Una lista de ordenamiento no lograda (0) no tiene celda en el perfil, y el manual no indica cómo marcarla: se dice así.
- Hanoi con menos movimientos de los que imprime la tabla A (7 y 14) no recibe código: decide el usuario.

**Pruebas obligatorias:** los 33 `casos_prueba`; el `caso_manual` (OM 193→85, PFA 18→90, DL 153→58, total 364→57) y su segundo aviso (con 80 aciertos en Stroop B, OM 189→73 y total 360→54); los ejemplos de la sección siguiente; cada caso límite; cada errata de las tablas A y B; cada valor sin código; la huella del JSON.

`docs/caso-del-manual.md` lo escribe una prueba con los números del motor. Si cambia a propósito, regenéralo con `npm test -- -u` y revisa la diferencia. No lo edites a mano.

## Calificación por subprueba

Modo **rápido** (se escriben las naturales) y **detallado** (se registran las respuestas y la aplicación calcula). El detallado permite corregir a mano y deja constancia. La regla completa está en el capítulo 4 del manual.

1. **Laberintos.** Los errores se suman y el tiempo se promedia. Solo cuentan los laberintos resueltos, también para los errores.
2. **Señalamiento autodirigido.** Cuadrícula 5×5 de la lámina 1. Un señalamiento contiguo al anterior (también en diagonal) no es acierto hasta que haya 12 señalamientos; desde el 13, sí. Repetir figura es perseveración; la primera vez que se señaló sigue contando. *Prueba:* el ejemplo del manual, con 16 señalamientos, da 13 aciertos, 2 perseveraciones y 11 omisiones.
3. **Ordenamiento alfabético.** Puntúa el número de ensayo en que se logra cada lista. No se aplica con 6-7 años. Con 8-9, y con 31-55 de escolaridad 4-9, solo las listas 1 y 2.
4. **Resta consecutiva.** Cada respuesta se compara con la anterior dada, no con la serie ideal. *Prueba:* 93 86 79 72 65 58 51 45 37 30 23 16 9 2 → 12 aciertos y 2 errores. Máximos: 13 (40−3) y 14 (100−7).
5. **Suma consecutiva.** Mismo criterio. Máximo 20.
6. **Clasificación de cartas.** 64 ensayos. Criterios: Color, Forma, Número, Forma, Número, Color; cambia a los 10 aciertos, seguidos o no. En cada ensayo se marca C, F, N u O, una o varias. La aplicación cuenta, avisa del cambio y **propone** el tipo de error; confirma el usuario, porque si coinciden varios el manual pide elegir uno. El primer error tras un cambio de criterio no se propone como «de mantenimiento» (lectura derivada, se rotula así).
7. **Clasificaciones semánticas.** Concreta 1, funcional 2, abstracta 3 (máximo 36). Con menos de 2 figuras no cuenta; las repetidas se fusionan.
8. **Stroop A** y 15, **Stroop B.** Máximo 84 aciertos. Aciertos + errores no pasa de 84.
9. **Fluidez verbal.** Un minuto. De 6 a 9 años se aceptan verbos en contexto o conjugados. Desde los 10 el manual no indica qué hacer con los conjugados.
10. **Juego de cartas.** El castigo sale de `juego_cartas` y se puede corregir a mano. La carta dudosa (bloque 4, posición 18) es configurable y vale 0 por defecto. *Prueba*, con los conteos del manual: 6, 3, 2, 7 y 7 cartas con 1, 1, 1, 2 y 3 castigos → 81 − 62 = 19 puntos y 56 % de riesgo.
11. **Refranes.** Correcta 1, cercana 0.5, según las tablas del manual. El refrán 5 admite dos correctas.
12. **Torre de Hanoi.** Movimientos, tiempo y errores tipo 1 y 2. La de 4 discos, desde los 10 años.
13. **Metamemoria.** Predicción − recordadas, en cinco ensayos. Positivos y negativos se suman por separado, sin signo. *Prueba:* 8−6 = 2 positivo; 5−8 = 3 negativo.
14. **Memoria visoespacial.** Usa la **lámina 1**; el manual dice «lámina 3» por error. Secuencia máxima de 0 a 4.

Impide valores imposibles y avisa de los improbables. Los tiempos se aceptan en segundos o en mm:ss.

## Registro detallado

`src/detalle/`, también TypeScript puro, lleva de la hoja a las naturales con las reglas del motor:
- `hojas.ts`: la forma de cada hoja, y cómo se lee si viene de un archivo. `calcular.ts`: qué puntuaciones da y, si no las da, qué falta. `cambios.ts`: lo que un cambio mueve en otra parte de la hoja. `registro.ts`: cómo conviven la hoja y lo escrito a mano.
- La evaluación guarda `naturales`, `detalle` (las hojas) y `corregidas` (lo escrito a mano habiendo hoja). El resultado sale siempre de `naturales`.
- **Corregir a mano** es escribir en la casilla de una puntuación que da la hoja, o tenerla escrita antes de empezarla. Cuenta lo escrito, la hoja no lo pisa, y queda constancia en el registro, en «¿De dónde sale este número?» y en Resultados, también impreso.
- Un tiempo que la hoja solo copia no se calcula: escrito en su casilla pasa a la hoja y no es una corrección.
- Lo que el manual no indica no se calcula solo: la hoja dice qué falta y espera la elección.
- Las pantallas están en `src/pantallas/registro/hojas/`, una por subprueba, con los dibujos de `src/pantallas/subpruebas/`. Una casilla de la hoja no lleva `data-variable`: ese atributo es de las puntuaciones.
- Los 45 casos de práctica pasan por `calcular()` en `pruebas/detalle.test.ts`. Así, la práctica y el registro califican igual.

## Contenido

- Cada afirmación teórica o interpretativa lleva su fuente: capítulo y sección del manual.
- Lo que no venga del manual se marca como «nota didáctica» y nunca se mezcla con él.
- Sin bibliografía externa salvo aprobación previa, y entonces con referencia real y verificable.
- El manual se contradice en algunas cifras. Usa DE 15 y «69 o menos», y muestra la contradicción en Aprender. Entre el capítulo 2 y el 4 manda el 4, que coincide con el material.
- Interpretación: «el rendimiento es compatible con…», nunca «tiene daño en…». Sin diagnósticos ni recomendaciones de tratamiento.
- El Cuestionario MP100-3 se deja fuera por decisión del usuario, aunque está entre los originales. Reserva su espacio y no lo recrees.

## Aprender y Practicar

Laberintos y Cartas fueron la muestra. El usuario aprobó el formato y las demás siguen el mismo molde.

**Contenido** (`src/contenido/`), un archivo por subprueba en cada carpeta y un `index.ts` que los reúne:
- `citas/`: el único lugar con texto literal. Una prueba busca cada cita en el Word, dentro de su sección, y anota su huella en `pruebas/citas-comprobadas.json`. En Vercel no está `material/`: allí se compara la huella. Al agregar o corregir una cita, con el Word presente: `APUNTAR_CITAS=1 npm test`.
- `fichas/`: bloques con fuente o con «nota didáctica». Uno sin ninguna de las dos no compila.
- `reglas/`: cada una con qué hacer, cómo se falla, su cita y la pantalla de la ficha que la explica. Los errores se guardan por regla, y de ahí sale lo que se propone repetir.
- `silencios/`: lo que el manual no indica, qué hace entonces la aplicación y una nota didáctica con la salida razonada. En la práctica guiada la respuesta correcta es «el manual no lo indica». El usuario pidió escribir todas las notas: ninguna situación nueva entra sin la suya. Las lecturas derivadas se rotulan así. `general.ts` reúne lo que afecta a toda la batería.
- `teoria/`: las lecciones de los capítulos 1 a 4, un archivo por capítulo. Usan los mismos bloques que las fichas. `momento` dice si el capítulo se lee antes o después de las 15 subpruebas, y de ahí sale la ruta sugerida.
- `areas.ts`: qué puntuaciones suma cada subprueba en cada área. Sale de `sumandos`, no se escribe a mano.
- Toda cifra que cite una lección se calcula con el motor en `pruebas/teoria.test.ts`. Si agregas una, agrega ahí su comprobación.

**Casos** (`src/practica/<subprueba>/`): se escriben una vez.
- `casos.ts` dice qué hace la persona; `guion.ts` lo convierte en pasos con `abrirGuion`; `reto.ts` lo reproduce con cronómetro y sin ayudas; `mesa.ts`, la preparación. `index.ts` los une en una `Definicion`. Demostración, práctica guiada y reto son tres formas de recorrer los mismos pasos.
- La clave la calcula el motor. `pruebas/retos.test.ts` comprueba que un registro perfecto sale sin diferencias y que cada error previsible recibe su explicación: agrega ahí una línea por subprueba.
- `pruebas/situaciones.test.ts` comprueba que siguen estando las situaciones obligatorias de la sección 6 de la especificación. Si cambias un caso, no quites la suya.
- Los totales del reto se califican sobre la hoja de quien practica: un fallo al anotar no se cobra otra vez al sumar.
- Cada escena trae su mesa y su hoja. `mesa: null` significa que ya no hay nada que mirar: la hoja ocupa todo el ancho.
- La persona ficticia tiene edad y escolaridad con baremo, y ninguna repite nombre. Lleva siempre el rótulo «Ejemplo simulado».
- La comparación señala todas las reglas que falló cada fila. Nada de «salió bien» si hubo un fallo de esa regla.

**Pantallas** (`src/pantallas/subpruebas/`): `crearTaller(DEFINICION, { Mesa, Hoja })`. La mesa es lo que ve el evaluador; la hoja, el protocolo. Los dibujos de las fichas van en `src/pantallas/aprender/figuras/`, un archivo por subprueba.
- `LeccionDeTeoria.tsx` muestra una lección; `EsquemaDeAreas.tsx`, las tres áreas y sus subpruebas. El dibujo del cerebro es un esquema propio que sitúa regiones: no lleva áreas numeradas ni límites que el manual no dé.
- **Láminas:** solo en Aprender y Practicar, nunca como estímulo de Aplicar. El archivo se llama `lamina-N` y se publica en `/laminas/`. Agrega cada una a `RUTAS` en `scripts/comprobar-acceso.mjs`.
- Lo que se dibuja encima de una lámina va dentro de `.sobre-lamina`: el papel sigue blanco en modo oscuro.
- Las láminas 4 y 5 no son archivos: se escriben con las palabras y las tintas del motor (`LaminaStroop.tsx`). Su rosa y su verde no llegan al contraste AA porque son el estímulo impreso; la clave del protocolo, que sí es texto para leer, los lleva más oscuros.
- Los signos van sobre una letra o una casilla, nunca sobre una frase: la tapan.

## Repaso, laboratorio y simulacro

**Tarjetas** (`src/contenido/tarjetas/`, calendario en `src/estudio/tarjetas.ts`). Las consignas salen de las citas y las cifras, de los datos. Los intervalos de repaso son una decisión propia: no se apoyan en bibliografía ni se presentan como si la tuvieran.

**Preguntas** (`src/practica/preguntas/`). Cada opción equivocada explica por qué lo es, y cada pregunta lleva su regla o su silencio. Se pide la seguridad antes de corregir.

**Personas inventadas** (`src/practica/personas/`). Tienen todas las subpruebas de su grupo y no se escriben: el identificador (`31-55_esc10-24.7`, grupo y número) es la semilla, y el mismo número da siempre la misma persona con las mismas respuestas.
- Los 45 casos de `casos.ts` enseñan una situación; las inventadas dan un protocolo entero. Las dos pasan por el mismo guion, así que `/practicar/<subprueba>/<persona>/reto` funciona con ambas.
- Cambiar un generador cambia a las personas ya usadas, y un simulacro guardado se compararía con otras respuestas. `pruebas/laboratorio.test.ts` guarda la clave de tres y falla si eso ocurre.
- `PERSONAS=100 npm test` revisa cien por grupo en vez de tres. Úsalo al tocar un generador.
- `cuentas(id)`, en `PRACTICAS[subprueba]`, da lo que hay que contar en su hoja. La clave la calcula el motor.

**Laboratorio** (`src/practica/laboratorio/`): `clave.ts` reúne el protocolo y `corregir.ts` lo corrige en cinco pasos: conteo, código, suma, tabla y clasificación.
- Cada paso se corrige con los números de quien califica: un error se señala donde nació y después solo se dice qué arrastra.
- Solo propone protocolos que se pueden cerrar sin decisiones pendientes, salvo el 0.5, donde valen las dos lecturas.

**Simulacro** (`src/estudio/simulacro.ts`): la misma persona en todas las subpruebas de su grupo, en orden, con el reto de cada una. No guarda nada propio: se reconstruye con los últimos retos de esa persona. Las erratas y el 0.5 exacto se deciden, como en una evaluación. Al escribir su informe se guarda en `banfe2-practica` con el identificador de `idDelSimulacro`, y nunca en `banfe2-evaluaciones`.

**Ruta sugerida** (`src/estudio/ruta.ts`): capítulos 1 y 2, las 15 subpruebas, capítulos 3 y 4, lo que haya por repetir, las preguntas, un protocolo y un simulacro.

## Aplicar

`src/aplicar/`, TypeScript puro, con sus pantallas en `src/pantallas/aplicar/`. Acompaña al material físico y no lo reemplaza: ninguna lámina se muestra aquí.
- `aplicacion.ts`: sesiones, cronómetros, observaciones, incidencias y subpruebas terminadas. Se guardan dentro de la evaluación.
- Un cronómetro guarda la hora de inicio y resta: sigue exacto en segundo plano o tras recargar. No cuentes segundos.
- `guion.ts` y `cronometros.ts` sacan la consigna y los límites de las citas y del motor, según el grupo.
- **Modo práctica** (`practica.ts`): una persona inventada, guardada en `banfe2-practica`. Su identificador empieza por `practica-`, y `claseDe(id)` decide el almacén y los avisos.

## Interpretación e informe

**Reglas** (`src/interpretacion/reglas.ts`), todas en un archivo para poder revisarlas. Cada una lleva `cuando` (cuándo habla), su fuente y `decir`, que devuelve el texto o `null`. Van de lo general a lo particular: validez, total, áreas, perfil, análisis cualitativo e hipótesis.
- Una regla sin fuente no compila. Un párrafo `{ nota }` se marca como nota didáctica.
- Una hipótesis pide dos puntuaciones bajas del mismo proceso, y trae siempre a favor, en contra y qué falta saber.
- `pruebas/interpretacion.test.ts` revisa que ninguna diagnostique, atribuya daño ni recomiende tratamiento, y que cada una hable en algún caso y calle en otro.
- Las advertencias (normas mexicanas, sin error de medida, sensibilidad de su grupo, no localiza una lesión) no se pueden borrar del informe.

**Informe** (`src/informe/`): `informe.ts` lo compone una sola vez para la pantalla, el papel y la copia como texto.
- El texto es corriente: una línea en blanco separa párrafos, «– » abre un punto y la fuente cierra entre corchetes (`bloques.ts`).
- Solo se guarda lo reescrito, junto a la propuesta que había. Si la de hoy es otra, se avisa y no se pisa (`borrador.ts`).
- El MP100-3 tiene su espacio reservado y vacío.

## Diseño: dirección A, «Protocolo»

El color dice quién puso el dato: negro, impreso en el manual; azul, anotado por el usuario; recuadro, calculado. El rojo es solo para erratas y correcciones, nunca para calificar a la persona. Una familia tipográfica, Archivo. Detalle en `docs/plan.md`, sección 5.

- Cada pantalla va en `src/pantallas/` y lo que comparten, en `src/ui/`. Los nombres de las subpruebas y sus puntuaciones salen de `src/contenido/subpruebas.ts`, con los rótulos del protocolo.
- `src/main.tsx` carga los estilos comunes, en orden. Cada pantalla importa después los suyos y puede ajustarlos: no importes un estilo común desde otro sitio, porque cambia ese orden.
- Los cuatro signos del registro de cartas (`src/ui/Marca.tsx`) significan lo mismo en toda la aplicación.
- Un código como A-9 o MP100-3 se escribe con `<SinPartir>` para que no se corte entre dos líneas. La letra no trae el guion de no separación.
- Una barra fija o pegada al borde necesita su `scroll-padding`: sin él, tapa lo que se enfoca con el teclado. Lo comprueba un recorrido.
- Cada pantalla cabe a lo ancho hasta 320 px. Sin resolver: en celulares estrechos algunos textos se salen unos píxeles de su casilla (el registro, las lecciones «No todo se aplica a todas las edades» y «Cuánto mueve un solo punto», y la hoja de Stroop B). Y el rótulo «Alteración leve-moderada» de la escala de resultados queda cruzado por una línea a 320 px.
- La política de seguridad bloquea `data:`, los `<style>` y los guiones en línea. Los dibujos van como SVG dentro de la página o como archivo.
- El resultado se imprime en cuatro hojas A4, dos verticales y dos apaisadas, cada una con la marca de borrador y con quién es. Lo comprueba un recorrido.

## Privacidad

- Las evaluaciones viven solo en el navegador (IndexedDB). El sitio nunca recibe datos de evaluados: ni base de datos, ni analítica, ni recursos remotos. La cabecera `Content-Security-Policy` de `vercel.json` lo impone; no la relajes.
- La persona evaluada se identifica con un código, nunca con su nombre.
- **Desde la fase 3 puede haber evaluaciones reales guardadas.** Se guardan las naturales y las decisiones; el resultado se recalcula siempre y al cerrar queda una foto. Si cambia la forma de una evaluación, sube la versión en `src/almacen/base.ts` y sigue leyendo las anteriores.
- **No hay copia de seguridad**, por decisión del usuario: borrar los datos del sitio borra las evaluaciones, y no hay forma de pasarlas de una dirección a otra. Ajustes lo avisa.
- Hay tres almacenes separados: `banfe2-evaluaciones`, `banfe2-practica` (aplicaciones de práctica y simulacros) y `banfe2-estudio` (`src/estudio/`).
- Cada dirección web tiene su propio almacén. Por eso la copia local usa siempre el puerto 22633: con otro, las evaluaciones parecerían perdidas.
- La aplicación ya no exporta archivos. `.gitignore` y la revisión previa siguen rechazando `copia-banfe2-…` y `evaluacion-banfe2-…`, por si queda alguno antiguo.
- No hagas una pantalla de contraseña en el navegador: no protege nada.

## GitHub y Vercel

**Todo se sube, pero nada queda abierto al público.** El manual, las láminas y los baremos tienen derechos de autor, y difundirlos resta validez a la prueba.

- El repositorio es privado. Nunca lo hagas público, ni el sitio, aunque simplifique algo. No copies nada de aquí a otro repositorio.
- `material/`, copias, evaluaciones exportadas, `.env*` y la compilación quedan fuera de git. Lo que la aplicación necesita va en `src/`.
- Un commit claro por avance. El trabajo va a la rama `vista-previa` y pasa a `main` tras la revisión del usuario. La rama se llama siempre igual para que su dirección web no cambie.
- Producción: `https://banfe2-plataforma.vercel.app`. Las evaluaciones se guardan ahí, nunca en la vista previa.
- Vista previa: `https://banfe2-plataforma-git-vista-previa-brunoargomedo.vercel.app`.
- No toques otros repositorios ni proyectos de Vercel del usuario: siguen públicos por decisión suya.
- Autor de los commits: el usuario, con su correo noreply, porque Vercel gratuito solo publica repositorios privados si el autor es el dueño de la cuenta. En cada clon nuevo:
  `git config author.name argomedojw-svg` y `git config author.email 307681131+argomedojw-svg@users.noreply.github.com`
- Antes de cada push se ejecuta sola la revisión de `scripts/revisar-antes-de-subir.mjs` (`npm install` la activa). No la saltes con `--no-verify`.
- Vercel: **Vercel Authentication** con alcance **All Deployments**. *Standard Protection* no basta, porque deja abierta la producción. Sin enlaces compartidos ni excepciones. Si la opción desaparece, detente y avisa.
- En cada publicación comprueba con `npm run acceso`, sin sesión iniciada, que la página principal y un archivo interno piden inicio de sesión, en producción y en vista previa. Mira la portada, los baremos (`/datos/baremos.js`) y las láminas (`/laminas/`), que por eso se compilan con nombre fijo.
- Vercel guarda además el código, con los baremos, y lo muestra en `/_src`. Por defecto solo lo abre quien inicia sesión como miembro del equipo. Desde una sesión en la nube no se puede comprobar: lo mira el usuario en una ventana de incógnito.
- `noindex` en la cabecera y en la página. No uses `robots.txt` para bloquear: impediría que los buscadores lean el `noindex`.

## Comandos

| Comando | Qué hace |
|---|---|
| `npm run dev` | Abre la aplicación mientras se edita |
| `npm run verificar` | Tipos y pruebas. Vercel lo ejecuta antes de compilar: si falla, no publica |
| `npm run recorridos` | Compila y recorre la aplicación en un navegador, en computadora y en tableta. Falla si la consola se queja o si algo sale a otra dirección. Vercel no lo ejecuta: hazlo antes de publicar |
| `npm run build` y `npm run preview` | Compila y sirve con las mismas cabeceras que Vercel |
| `npm run paquete` | Prepara en `paquete/BANFE-2/` la copia local para Windows, que se entrega en un ZIP. El servidor (`local/servidor.ps1`) tiene que funcionar con el Windows PowerShell 5.1 que trae el sistema |
| `npm run revisar` | Revisión previa a la subida, a mano |
| `npm run acceso` | Comprueba sin sesión que lo publicado pide inicio de sesión. En una sesión en la nube, con `NODE_USE_ENV_PROXY=1` delante |
