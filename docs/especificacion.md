# Plataforma personal de estudio y calificación de la BANFE-2

Vas a construir una aplicación web **de uso personal y acceso privado** para que yo aprenda a aplicar, practicar, calificar e interpretar la BANFE-2 (Batería Neuropsicológica de Funciones Ejecutivas y Lóbulos Frontales-2). Todo en español.

**Quién soy:** estudiante de psicología de últimos ciclos, también diseñador gráfico y técnico en informática. Uso Windows. Entiendo explicaciones técnicas breves. Corrígeme con franqueza si pido algo que esté mal.

**Cómo trabajar conmigo**
- Empieza en modo plan. Lee los materiales, preséntame el plan y espera mi aprobación antes de escribir código.
- Trabaja por fases (sección 13). Al terminar cada una: ejecuta las pruebas, dime cómo verla funcionando y detente hasta que yo la revise.
- **Nunca inventes** un baremo, una regla, una consigna ni una interpretación. Si el material no lo dice, escribe "el manual no lo indica" y pregúntame.
- Crea un `CLAUDE.md` con las reglas permanentes de este proyecto: las de esta sección y las de las secciones 2, 3, 4 y 12.

---

## 1. Materiales (carpeta `material/`)

| Archivo | Para qué sirve |
|---|---|
| `banfe2_datos.json` | **Única fuente para los cálculos.** Baremos, perfiles, erratas, secuencias del juego de cartas y casos de prueba |
| `BANFE-2_Manual_Corregido.docx` | Fuente de la teoría, las consignas y las reglas de calificación. Lee también sus comentarios al margen |
| `BANFE-2_Protocolo_Corregido.docx` | Modelo de los formularios de registro y de la hoja de resumen |
| `BANFE-2_Perfiles_de_Ejecucion.docx` | Modelo visual del perfil gráfico |
| `BANFE-2_Laminas_MP100-4.docx` | Láminas 1 a 5 |
| `BANFE-2_Tarjetas_Clasificacion_MP100-6.docx` | Las 64 tarjetas |

No vuelvas a extraer los baremos de los Word: ya están extraídos y comprobados en el JSON. No modifiques los archivos de `material/`.

### Estructura de `banfe2_datos.json`
- `grupos[]`: los 11 grupos normativos. Cada uno tiene `edad`, `escolaridad` (null en menores de 16), `sumandos`, `tablaA`, `tablaB` y `perfil`.
  - `sumandos.OM | PFA | DL`: `codificadas` (pasan por la tabla A) y `naturales_directas` (se suman tal cual).
  - `tablaA[variable]`: cinco rangos, para los códigos 1 a 5. `null` = ese código no existe. `max: null` = sin límite superior.
  - `tablaB.OM | PFA | DL | TOTAL`: pares `[natural, normalizada]`.
  - `perfil[variable]`: puntuación normalizada (1 a 19) → rango natural.
- `erratas[]`: errores impresos, con el valor propuesto cuando se puede deducir. Las tablas conservan lo impreso.
- `juego_cartas`, `caso_manual`, `casos_prueba` (33 casos con resultado esperado).

---

## 2. Motor de calificación

Escríbelo como módulo TypeScript puro, sin interfaz, y con pruebas antes que cualquier pantalla.

1. **Elegir grupo** según edad y, desde los 16 años, escolaridad. La edad se calcula en años cumplidos **a la fecha de evaluación**.
2. **Codificar** cada variable de `codificadas` con la tabla A.
3. **Sumar por área:** códigos + naturales directas. Ejemplo: orbitomedial = 8 códigos + aciertos de Stroop A + aciertos de Stroop B.
4. **Total de la batería** = OM + PFA + DL, en puntuación natural.
5. **Normalizar** los cuatro totales con la tabla B (media 100, DE 15). No promedies las áreas para obtener el total.
6. **Clasificar:** ≥116 normal alto · 85-115 normal · 70-84 alteración leve-moderada · ≤69 alteración severa.
7. **Perfil por subprueba** (media 10, DE 3): 14-19 normal alto · 7-13 normal · 4-6 leve-moderada · 1-3 severa. Si el valor cae en más de una celda, muestra el intervalo, no elijas una.

### Casos límite
- **Sin baremo:** menores de 6 o mayores de 80 años; de 16 a 55 con menos de 4 años de escolaridad; de 56 en adelante con menos de 10; más de 24 años de escolaridad. Se puede registrar, pero no se normaliza. Explica el motivo; no uses el grupo más cercano.
- **Subprueba que no corresponde al grupo:** no se pide ni se suma. La lista correcta es la de `sumandos`.
- **Subprueba que sí corresponde pero falta:** el área queda "incompleta", sin puntuación normalizada ni total. El manual no da regla de prorrateo. Distingue siempre entre "no aplicada" y cero.
- **Ordenamiento alfabético:** si la lista no se logra en cinco ensayos, natural 0 y código 0.
- **Total fuera de la tabla B:** muestra "por debajo de X" o "por encima de X", sin extrapolar.
- **Puntuación negativa en el juego de cartas:** es válida, pero la tabla A empieza en 0 o más. Avisa y pídeme decidir el código.
- **Redondeo:** decimal menor de 0.5 baja, mayor de 0.5 sube (regla del manual). El manual **no dice** qué hacer con 0.5 exacto, y los refranes lo producen: pídeme decidir y guarda la decisión.
- **Torre de Hanoi de 4 discos:** el manual dice que el mínimo es 14 movimientos, pero matemáticamente es 15 (2⁴−1). Avisa si se ingresa 14. Con 3 discos el mínimo es 7.

### Erratas
Cuando un cálculo toque una errata:
- Muestra el valor impreso, el propuesto y el motivo. No corrijas en silencio.
- No cierres el resultado hasta que yo elija. Guarda la elección en la evaluación e indícala en el informe.
- Si `propuesto` es null, no sugieras ninguno.

### Pruebas obligatorias
- Los 33 `casos_prueba` y el `caso_manual` deben coincidir exactamente.
- **Caso del manual** (55 años, 17 de escolaridad). Esperado: OM 193→85, PFA 18→90, DL **153→58**, total **364→57**. El manual imprime DL 152 y total 363→56 porque codificó mal una perseveración. Incluye también el segundo aviso de `caso_manual.notas`.
- Los ejemplos de la sección 3.
- Pruebas para cada caso límite y cada errata de las tablas A y B.

---

## 3. Calificación por subprueba

Cada subprueba tiene dos modos: **rápido** (escribo las puntuaciones naturales) y **detallado** (registro las respuestas y la aplicación calcula). El detallado siempre permite corregir a mano y deja constancia. Lee la regla completa en el manual, capítulo 4; esto es lo que más se confunde:

1. **Laberintos.** Los errores se suman; el tiempo se **promedia** entre los laberintos resueltos.
2. **Señalamiento autodirigido.** Cuadrícula 5×5 de la lámina 1; marco el orden señalado. Un señalamiento contiguo al anterior (también en diagonal) no es acierto hasta que haya 12 señalamientos; después sí. Repetir figura = perseveración. *Prueba:* el ejemplo del manual, con 16 señalamientos, da 13 aciertos, 2 perseveraciones y 11 omisiones.
3. **Ordenamiento alfabético.** La puntuación es el número de ensayo en que se logra cada lista. Con 6-7 años no se aplica; con 8-9 años, y con 31-55 de escolaridad 4-9, solo las listas 1 y 2.
4. **Resta consecutiva.** Cada respuesta se compara con la **anterior dada**, no con la serie ideal. *Prueba:* 93 86 79 72 65 58 51 45 37 30 23 16 9 2 → 12 aciertos y 2 errores. Máximos: 13 (40−3) y 14 (100−7).
5. **Suma consecutiva.** Mismo criterio. Máximo 20.
6. **Clasificación de cartas.** 64 ensayos. Orden de criterios: Color, Forma, Número, Forma, Número, Color; cambia a los 10 aciertos, **seguidos o no**. En cada ensayo marco C, F, N u O, una o varias. La aplicación lleva el conteo, me avisa cuándo cambiar y **propone**, según el manual, si es error, perseveración, perseveración diferida o error de mantenimiento. Yo confirmo: cuando coinciden varios tipos, el manual pide elegir uno.
7. **Clasificaciones semánticas.** Concreta 1, funcional 2, abstracta 3 (máximo 36). Categoría con menos de 2 figuras no cuenta; las repetidas se fusionan.
8. **Stroop A** (y la subprueba 15, **Stroop B**). Máximo 84 aciertos. Aciertos + errores no puede pasar de 84.
9. **Fluidez verbal.** Un minuto. Con 6 a 9 años se aceptan verbos en contexto o conjugados.
10. **Juego de cartas.** Registro cada carta elegida; el castigo sale de `juego_cartas`. Deja configurable la carta dudosa (bloque 4, posición 18; por defecto 0) y permite corregir castigos a mano. *Prueba* (con los conteos del manual, no con la secuencia): 6, 3, 2, 7 y 7 cartas con 1, 1, 1, 2 y 3 castigos → 81 − 62 = 19 puntos y 56 % de riesgo.
11. **Selección de refranes.** Respuesta correcta 1 punto, cercana 0.5. Usa las tablas del manual. El refrán 5 admite dos correctas.
12. **Torre de Hanoi.** Movimientos, tiempo y errores tipo 1 y 2. La de 4 discos, desde los 10 años.
13. **Metamemoria.** Predicción − recordadas, en cinco ensayos. Positivos y negativos se suman por separado, sin signo. *Prueba:* 8−6 = 2 positivo; 5−8 = 3 negativo.
14. **Memoria visoespacial.** Usa la **lámina 1**. En las instrucciones el manual dice "lámina 3" por error. Secuencia máxima de 0 a 4.

Validaciones: impide valores imposibles y avisa de los improbables. Los tiempos se aceptan como segundos o mm:ss.

---

## 4. Reglas de contenido

- Cada afirmación teórica o interpretativa lleva su fuente: capítulo y sección del manual.
- Lo que no venga del manual se marca con otra etiqueta ("nota didáctica") y nunca se mezcla con él.
- No agregues bibliografía externa sin preguntarme. Si te la apruebo, debe llevar una referencia real y verificable.
- El manual contradice sus propias cifras en algún punto (un pasaje dice DE 10 y el resto 15; "menos de 69" frente a "69 o menos"). Usa 15 y "69 o menos", y muestra la contradicción en la sección de estudio.

---

## 5. Módulo Aprender

Quiero estudiar, no leer un manual pegado en pantalla. Bloques cortos, un concepto por pantalla, texto ampliable y nada de muros de texto. **Resumir en pantalla no significa perder información:** el detalle completo debe estar a un clic.

- **Teoría:** capítulos 1 a 4 en lecciones breves. Esquema interactivo de las tres áreas (orbitomedial, prefrontal anterior y dorsolateral) y de qué subprueba evalúa cada una. Una subprueba puede aportar a más de un área; que se vea.
- **Ficha de cada una de las 15 subpruebas:** objetivo, área, edades, material, tiempo límite, consigna literal, registro, calificación, errores frecuentes del evaluador y ejemplo resuelto.
- **Analogías:** una por concepto difícil, marcada como nota didáctica y con su límite ("en qué falla esta comparación").
- **Tarjetas de repaso** con repetición espaciada: consignas, tiempos, edades y criterios.
- **Preguntas** con explicación del error y enlace a la ficha.
- **Ruta sugerida** y progreso por subprueba: teoría, consigna, calificación y práctica.

---

## 6. Módulo Practicar

Es la parte central: quiero **ver y ensayar cómo se aplica cada una de las 15 subpruebas**. Usa personas ficticias de distintas edades.

**Tres niveles por subprueba**
1. **Demostración.** Una aplicación completa, paso a paso, como un guion con cuatro carriles: *qué dice el evaluador* (consigna literal), *qué hace la persona*, *qué anota el evaluador* y *por qué*. El protocolo se va llenando a la vista. Con avanzar, retroceder y reproducción automática.
2. **Práctica guiada.** La persona ficticia responde y yo decido: qué decir, qué anotar, si intervengo o cuándo detener. Corrección inmediata, con la regla del manual.
3. **Reto.** Aplicación completa con cronómetro y sin ayudas. Al final, comparación entre mi registro y el correcto, error por error.

**Al menos tres ejemplos por subprueba:** uno sin complicaciones, uno con errores típicos y uno con una decisión difícil. Como mínimo deben aparecer estas situaciones:

| Subprueba | Situación que debe practicarse |
|---|---|
| 1. Laberintos | Entra a un camino sin salida: contar el error solo si recorre más de la mitad. No completa un laberinto en el tiempo límite |
| 2. Señalamiento autodirigido | Señala una figura contigua antes y después del señalamiento 12. Repite una figura |
| 3. Ordenamiento alfabético | Una intrusión que se repite en el ensayo siguiente pasa a ser perseveración. No logra la lista en cinco ensayos |
| 4. Resta consecutiva | Se equivoca una vez y sigue restando bien desde el número equivocado |
| 5. Suma consecutiva | Dice "uno" al comenzar: no se registra. Intenta contar con los dedos |
| 6. Clasificación de cartas | Una carta coincide con dos criterios. Llega a 10 aciertos no seguidos. Perseveración frente a perseveración diferida |
| 7. Clasificaciones semánticas | Repite una categoría con otros animales. Forma un grupo de un solo animal |
| 8. Stroop A | Dice "ro-verde" y se corrige: cuenta como error |
| 9. Fluidez verbal | Dice un sustantivo, repite un verbo. Un niño de 7 años dice "hacer la tarea" |
| 10. Juego de cartas | Montaje de los bloques y orden de los castigos. Sale un 0. Las tres preguntas finales |
| 11. Refranes | Elige la opción cercana. Elige una de las dos correctas del refrán 5 |
| 12. Torre de Hanoi | Mueve dos discos a la vez (tipo 1). Pone uno grande sobre uno pequeño (tipo 2) |
| 13. Metamemoria | Predice de más y de menos. Recuerda las nueve palabras antes del quinto ensayo: se continúa |
| 14. Memoria visoespacial | Falla el primer ensayo y acierta el segundo. Falla los dos: se termina |
| 15. Stroop B | Sigue leyendo en una columna donde se indicó "color" |

**También debe incluir**
- **Preparación de la mesa** en cada subprueba: qué material se coloca, dónde y de qué lado, según lo que diga el manual.
- **Laboratorio de calificación:** protocolos ya respondidos para que yo los califique. La aplicación me muestra en qué paso me equivoqué: conteo, código, suma, tabla o clasificación.
- **Simulacro completo:** todas las subpruebas de un grupo de edad, en orden, hasta el informe.
- **Registro de errores frecuentes:** la aplicación guarda en qué fallo y me propone repetirlo.

**Reglas de esta sección**
- La consigna es literal del manual. Las respuestas de la persona ficticia son inventadas y se rotulan "ejemplo simulado".
- La clave de cada ejemplo se calcula con el motor o se justifica con la regla citada. Agrega una prueba automática por ejemplo.
- Si el manual no dice cómo actuar ante una situación, la respuesta correcta es "el manual no lo indica", y se me pregunta si quiero una nota didáctica.
- Los casos de práctica se guardan aparte de las evaluaciones reales.

---

## 7. Módulo Aplicar

Acompaña la aplicación con el material físico; **no lo reemplaza**, porque los baremos se obtuvieron con lápiz y papel.

- Solo muestra las subpruebas del grupo normativo, en el orden del protocolo.
- Pantalla por subprueba: consigna en letra grande, lista de materiales, cronómetro con aviso de tiempo límite según la edad y registro rápido.
- El cronómetro debe seguir siendo exacto si la pestaña queda en segundo plano.
- Modo **práctica** (persona ficticia) separado visualmente del modo **evaluación**.
- Observaciones conductuales por subprueba. Autoguardado, pausa y reanudación.
- Las láminas se ven solo en Aprender, no como estímulo de aplicación.

---

## 8. Módulo Resultados

- Hoja de resumen igual a la del protocolo: natural, codificada, subtotales y totales.
- Las cuatro puntuaciones normalizadas sobre una escala con las bandas de clasificación.
- Perfil por subprueba equivalente al original.
- **"¿De dónde sale este número?"**: al pulsar cualquier puntaje se ve la cadena completa (natural → rango de la tabla → código → suma → normalizada), con el nombre de la tabla.
- Comparación entre dos evaluaciones de la misma persona, con aviso de que un cambio puede deberse a la práctica o al error de medida.

---

## 9. Módulo Interpretación

Basado en **reglas escritas**, revisables en un archivo aparte, no en una IA. Va de lo general a lo particular:

1. Validez de la aplicación (incidencias, subpruebas faltantes, erratas).
2. Total de la batería.
3. Tres áreas: qué evalúa cada una y qué nivel obtuvo.
4. Subpruebas fuertes y débiles según el perfil.
5. Análisis cualitativo: tipo de errores, diferencia entre velocidad y precisión, observaciones.
6. Hipótesis, siempre con lo que las apoya, lo que las contradice y qué información falta.

**Lenguaje:** "el rendimiento es compatible con…", nunca "tiene daño en…". No emitas diagnósticos ni recomendaciones de tratamiento.

**Advertencias que deben aparecer**
- Las normas son mexicanas: 450 personas, muestreo por conveniencia, repartidas en 11 grupos. Usarlas en Perú exige cautela.
- El manual informa acuerdo entre aplicadores de .80. Si no encuentras en él el error estándar de medida, dilo y no inventes intervalos.
- **El área prefrontal anterior es muy sensible:** en el grupo 31-55 con escolaridad 10-24, un punto natural mueve unos 7 puntos normalizados. Calcula este dato en cada grupo y muéstralo.
- Una puntuación baja no localiza una lesión.

**Informe:** borrador editable con datos, pruebas, resultados, interpretación y observaciones. Impresión en A4 y copia como texto. Lleva la marca "Borrador de estudio: requiere revisión de un profesional supervisor".

---

## 10. Datos y privacidad

- Las evaluaciones se guardan **solo en el navegador de mi equipo** (IndexedDB). El sitio en Vercel entrega la aplicación, pero nunca recibe datos de evaluados. Sin base de datos, analítica ni fuentes remotas.
- Los datos no se sincronizan entre dispositivos ni entre direcciones web distintas. Avísalo en la interfaz: las evaluaciones van siempre en la dirección de producción, no en las de vista previa.
- Identifica a la persona con un **código**, no con su nombre. Guarda edad y escolaridad; la fecha de nacimiento es opcional.
- Exportar e importar copia de seguridad, con opción de **cifrarla con contraseña** (Web Crypto). Recuérdame hacerla.
- Borrar una evaluación pide confirmación.
- No agregues una pantalla de contraseña hecha en el navegador: no protege nada, porque los archivos se pueden descargar igual. El acceso se controla en Vercel (sección 12).

---

## 11. Técnica y diseño

- React + TypeScript + Vite, Vitest para el motor y Playwright para los recorridos principales. Si propones otra cosa, justifícala en el plan.
- Debe funcionar en Vercel y también en local con un lanzador sencillo para Windows. Propón en el plan cómo usarla sin internet y explica cómo convive eso con el inicio de sesión de Vercel.
- Funciona en computadora y tableta; en celular, al menos el módulo Aprender.
- Modo claro y oscuro, uso con teclado y contraste AA. Las bandas de resultado se distinguen también por texto o forma, no solo por color.
- **Diseño:** soy diseñador, así que cuida tipografía, retícula y jerarquía. Sobrio y clínico, sin aspecto de plantilla. Antes de programar pantallas, propón dos direcciones visuales y espera mi elección.

Navegación: Inicio · Aprender · Practicar · Aplicar · Evaluaciones · Resultados · Ajustes.

---

## 12. GitHub, Vercel y límites

El manual, las láminas y los baremos están protegidos por derechos de autor, y difundirlos resta validez a la prueba. Por eso **todo se sube, pero nada queda abierto al público**.

**GitHub**
- Revisa si `git` y `gh` están instalados y con sesión iniciada. Si falta algo, guíame; el inicio de sesión lo hago yo.
- Crea un repositorio nuevo y **privado** llamado `banfe2-plataforma`. Comprueba que es privado antes del primer push.
- `.gitignore` excluye `material/`, copias de seguridad, evaluaciones exportadas, `.env*` y la compilación. Lo que la aplicación necesita (datos, textos e imágenes) va en `src/`.
- Un commit claro por avance. Antes de cada push, revisa que no haya claves ni datos de personas.

**Vercel, en este orden**
1. Conecta el repositorio con una **página de prueba vacía**, sin contenido de la BANFE.
2. En *Settings → Deployment Protection*, activa **Vercel Authentication** con alcance **All Deployments**. *Standard Protection* no basta: deja abierta la dirección de producción.
3. Compruébalo sin sesión iniciada: la página principal y un archivo interno deben pedir inicio de sesión, tanto en producción como en vista previa.
4. **Solo si esa prueba pasa**, sube el contenido real. Repite la comprobación con el archivo de baremos y una lámina.
5. Agrega `noindex`. No crees enlaces compartidos ni excepciones de protección.

Si la opción All Deployments no aparece en mi cuenta, detente y dímelo. No publiques sin protección. Consulta la documentación actual de Vercel, porque estas opciones cambian.

**Otros límites**
- Nunca hagas público el repositorio ni el sitio, aunque simplifique algo.
- El Cuestionario de daño frontal (MP100-3) no está en mis materiales. No lo recrees; deja el espacio previsto.
- No reproduzcas baremos de memoria ni desde internet.

---

## 13. Fases

0. **Plan:** leer materiales, resumir lo entendido, señalar dudas y contradicciones, proponer arquitectura y dos direcciones visuales. **Sin código.**
1. **Repositorio privado y Vercel protegido**, con la página de prueba (sección 12, hasta el paso 3).
2. **Motor + pruebas.** Entrega la tabla con el caso del manual paso a paso.
3. **Calificación en modo rápido + Resultados.** Primera publicación con contenido real. Desde aquí ya debe servirme.
4. **Aprender y Practicar, muestra:** Laberintos y Clasificación de cartas completas, con ficha y los tres niveles de práctica. Espera mi aprobación del formato.
5. **Aprender y Practicar, las otras 13 subpruebas**, en grupos de tres o cuatro.
6. **Calificación en modo detallado.**
7. **Tarjetas, preguntas, laboratorio de calificación y simulacro completo.**
8. **Aplicar:** consignas, cronómetros y registro.
9. **Interpretación e informe.**
10. **Cierre:** copias de seguridad, accesibilidad, uso sin internet, nueva comprobación de acceso y guía de uso de una página.

**Una fase está terminada** cuando sus pruebas pasan, la abriste tú mismo en el navegador, no hay errores en consola, está publicada con la protección comprobada (desde la fase 3) y me dijiste con claridad qué falta o qué no pudiste comprobar.

Empieza por la fase 0.
