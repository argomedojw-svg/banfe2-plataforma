# Plataforma personal BANFE-2: plan (fase 0)

## Contexto

Quieres aprender a aplicar, practicar, calificar e interpretar la BANFE-2 con una aplicación web privada, en español y para uso personal. Leí los ocho adjuntos: los seis de tu tabla y dos que no figuran en ella. Aquí están lo entendido, lo que te corrijo, las dudas, la arquitectura y las direcciones visuales. No hay código escrito.

**Aprobar este plan autoriza solo la fase 1.** Al final de cada fase me detengo hasta que la revises.

## Decisiones tomadas

| Tema | Elegiste |
|---|---|
| Dirección visual | A · Protocolo |
| Cuestionario MP100-3 | Reservar el espacio, sin contenido |
| Nueve valores sin código en la tabla A | Propongo el código en los seis que se deducen; en los otros tres solo aviso. Tú confirmas siempre |
| Autor de los commits | Tu usuario de GitHub, con correo noreply; Claude como coautor |

## 1. Lo entendido

- **Qué mide.** 15 subpruebas alimentan tres áreas. Tres aportan a dos a la vez: Laberintos y Clasificación de cartas (orbitomedial y dorsolateral) y Clasificaciones semánticas (prefrontal anterior y dorsolateral).
- **Cómo se calcula.** Natural → código 1 a 5 (tabla A) → suma por área, junto con las naturales directas → normalizada (tabla B) → nivel. El total sale de la suma natural, no del promedio de las áreas.
- **A quién.** 11 grupos normativos. Con 6-7 años se aplican 9 subpruebas; con 8-9, 14; desde los 10, las 15.
- **Para qué.** Practicar es el centro. Aplicar acompaña al material físico, no lo sustituye. Interpretar ofrece hipótesis con su fuente, nunca diagnósticos.

Probé tus datos con un cálculo en memoria (el motor se escribe en la fase 2):

| Comprobación | Resultado |
|---|---|
| Algoritmo de tu sección 2 | 33 de 33 casos y el caso del manual: 193→85, 18→90, 153→58, 364→57 |
| JSON contra los Word | Sin diferencias de contenido: 374 filas de la tabla A, 44 columnas de la B, 465 de los perfiles |
| Láminas 4 y 5 contra la clave del protocolo | Coinciden |
| Juego de cartas contra el PDF adjunto | Coincide, salvo la carta dudosa: el PDF trae −8. Sigue en 0, configurable |

## 2. Lo que te corrijo o te advierto

1. **Tu repositorio `tutor-neurodesarrollo` es público.** Contiene el capítulo del DSM-5-TR (unos 297 000 caracteres) y su propio README pide mantenerlo privado. Se cambia en GitHub: *Settings → General → Danger Zone → Change repository visibility*. No lo toco sin que me lo pidas. Nada de la BANFE entrará ahí.
2. **El Cuestionario MP100-3 sí está entre tus adjuntos.** Su espacio queda reservado. El manual lo califica de dos formas incompatibles: escala de 1 a 5 (cap. 2) y un punto por característica (cap. 4).
3. **La copia de seguridad no puede esperar a la fase 10.** Desde la fase 3 guardarás evaluaciones solo en el navegador, y borrar los datos del sitio las elimina. La adelanto a la fase 3.
4. **Las reglas del modo detallado hacen falta antes de la fase 6.** La clave de cada práctica se calcula con el motor, así que las escribo en las fases 4 y 5. La fase 6 agrega solo las pantallas de registro.
5. **El área orbitomedial también es muy sensible**, no solo la prefrontal anterior. En el caso del manual, 165 de sus 193 puntos naturales (85 %) son aciertos de Stroop. Con diez aciertos menos, el área cae de 85 (normal) a 55 (severa). Mostraré la sensibilidad de las cuatro puntuaciones en cada grupo.
6. **Laberintos sin resolver.** Tu resumen limita a los resueltos solo el promedio de tiempo. El manual limita toda la calificación, también los errores (cap. 4, «Laberintos», Calificación). Sigo el manual.
7. **Derechos de autor.** El aviso del manual prohíbe reproducirlo sin permiso escrito, y subirlo a un repositorio privado también es una reproducción. Restringir el acceso reduce la difusión, pero no cambia eso. La decisión es tuya; lo digo una sola vez.

## 3. Dudas y contradicciones

Regla general: lo que el material no resuelve aparece como **decisión pendiente** (valor impreso, propuesta si existe, motivo). Tú eliges, y la elección queda guardada en la evaluación y en el informe.

**En los datos**

| Hallazgo | Qué haré |
|---|---|
| Seis valores sin código que se deducen: Fluidez ≥20 (12-13); riesgo 0 % (16-30 con esc. 10-24, y 66-80); y en 66-80, perseveraciones de cartas 0, perseveraciones visoespaciales ≥5 y errores de orden ≥10 | Propongo el código del extremo vecino |
| Tres que no se deducen: en 66-80, un 0 en puntuación del juego, abstractas o total de categorías. El código 1 está en blanco | Aviso, sin proponer |
| La columna PFA de la tabla B es idéntica en 14-15 y en 31-55 con esc. 4-9 (17 valores). Puede ser real, de imprenta o de transcripción | Uso lo impreso. Conviene que mires el escaneo de B-5 y B-9 |
| Perfil de 66-80, Fluidez: «33-4» parece 33-34 por sus vecinas, pero `propuesto` es null | No sugiero nada, como pediste. Si lo confirmas, se cambia en el JSON |

**Donde el manual se contradice**

| Tema | Contradicción | Qué haré |
|---|---|---|
| Señalamiento | El texto excluye las figuras «perseveradas»; su ejemplo cuenta la primera vez de dos figuras repetidas (13 aciertos, no 11) | Manda el ejemplo |
| Límites de tiempo | En 11 celdas el código 1 empieza después del límite. Hanoi de 4 discos se suspende a los 240 s, y en 56-65 el código 1 empieza en 314 s | Aviso, sin bloquear |
| Hanoi desde los 8 años | El manual da cuatro minutos «de la segunda tarea», que con 8-9 años no se aplica. El protocolo da 4 min | Cuatro minutos por tarea |
| Juego de cartas | Manual: 54 casillas y 3 preguntas finales. Protocolo: 50 casillas y 4 preguntas | 54 casillas; muestro las 4 preguntas con su origen |
| Metamemoria | El ejemplo da «total de errores: 5» contando ensayos; por magnitud son 7 | No afecta al cálculo; se explica en la ficha |
| Ordenamiento | La tabla de ejemplo pone dos palabras en el mismo lugar | No la uso como prueba |
| Capítulo 2 frente al 4 | Figuras de las tarjetas, memoria visoespacial de 4-9 o 4-7, duración de 30-40 o 50 min | Manda el 4, que coincide con el material; la contradicción se enseña en Aprender |

**Donde el manual no lo indica**

| Tema | Mientras no decidas otra cosa |
|---|---|
| Qué anotar si una tarea se corta por tiempo (Hanoi, refranes) | Te pregunto cada vez: lo logrado o «sin dato» |
| Cartas: qué criterio sigue tras completar las seis categorías | Te pregunto |
| Cartas: si el primer error tras un cambio de criterio es «de mantenimiento» | No lo propongo: quien cambió fue el evaluador. Va marcado como lectura derivada |
| Señalamiento n.º 12 si es contiguo | No es acierto; desde el 13 sí, según tu regla y el ejemplo |
| Verbos conjugados desde los 10 años | Te pregunto |
| 0.5 exacto: también puede salir en tiempo de laberintos, promedio de animales y % de riesgo | La misma decisión en los cuatro |
| Error estándar de medida | No aparece en el manual: la aplicación lo dice y no calcula intervalos |

El 999 del manual (tarea no realizada) se guarda como «no aplicada», nunca como número.

## 4. Arquitectura

React, TypeScript y Vite, con Vitest y Playwright, como pediste. Agrego solo `idb` (IndexedDB), `react-router` (navegación con `#`, igual en Vercel y en local), la tipografía alojada en el proyecto y, en la fase 10, `vite-plugin-pwa`. Cualquier otra dependencia te la consulto.

```
banfe2-plataforma/
├─ CLAUDE.md            reglas permanentes (tus secciones 1, 2, 3, 4 y 12) y las decisiones de arriba
├─ material/            originales, fuera de git
├─ src/datos/           banfe2_datos.json sin cambios + erratas-adicionales.json
├─ src/motor/           TypeScript puro: grupo, códigos, sumas, normalización, perfil, cadena
│  └─ subpruebas/       reglas del modo detallado, una por subprueba
├─ src/contenido/       teoría, fichas y consignas
├─ src/practica/        casos simulados
├─ src/interpretacion/  reglas.ts, un solo archivo revisable
├─ src/almacen/         IndexedDB, copias y cifrado
├─ src/ui/  src/pantallas/
├─ pruebas/             motor, contenido, casos y recorridos
├─ local/               Iniciar-BANFE.bat y servidor.ps1
└─ vercel.json          noindex
```

1. **Tres capas que no se mezclan:** lo impreso, las erratas y tus decisiones. Una prueba compara la huella SHA-256 del JSON con la del original.
2. **El motor devuelve el resultado y su cadena.** De ahí salen «¿De dónde sale este número?», el laboratorio y el informe. Con una decisión pendiente, el resultado no se cierra.
3. **Un caso de práctica se escribe una vez**, como secuencia de pasos (quién, qué dice, qué anota, por qué, fuente). Demostración, guiada y reto son tres formas de reproducirlo: 45 casos, no 135 guiones.
4. **Cada texto lleva su origen.** Un bloque sin fuente ni etiqueta «nota didáctica» no compila. Otra prueba busca cada cita literal en el Word y falla si no coincide.
5. **Dos almacenes separados:** evaluaciones y estudio. Se guardan las naturales y tus decisiones; el resultado se recalcula, y al cerrar se conserva una foto.
6. **El cronómetro resta horas, no cuenta segundos:** sigue exacto en segundo plano o tras recargar.
7. **Copia de seguridad** en un archivo, con cifrado opcional (contraseña → PBKDF2 → AES-GCM). Si olvidas la contraseña, no se recupera.

De tu tutor reutilizo tres ideas, reescritas con pruebas: intervalos de repaso (`index.html:222`), calibración de seguridad (`index.html:377`) y «Mis errores» (`index.html:409`).

### Publicación
Una rama por fase → vista previa protegida → tu revisión → `main` → producción. Vercel ejecuta las pruebas antes de compilar: si fallan, no publica.

### Sin internet, y cómo convive con el inicio de sesión de Vercel
- **Vía principal (fase 10): la misma dirección de producción, instalada.** Entras una vez con tu sesión de Vercel y la aplicación guarda una copia de sí misma en el navegador. Desde entonces abre sin internet, en la misma dirección y con las mismas evaluaciones. Vercel controla quién la descarga y la actualiza: como la biblioteca, que pide el carné al prestar el libro y no cada vez que lo abres en casa. En qué falla la comparación: esta copia no se devuelve, y quien entre en tu sesión de Windows podrá abrirla.
- **Respaldo (fase 3): lanzador para Windows.** Una carpeta con la aplicación compilada y un `.bat` que levanta un servidor mínimo con PowerShell, sin instalar nada. Abre en `localhost`, que es otra dirección y, por tanto, otro almacén. Las evaluaciones pasan de uno a otro con la copia de seguridad.

| Dirección | Practicar | Guardar evaluaciones |
|---|---|---|
| Producción | Sí | Sí |
| Vista previa | Sí | No |
| Local | Sí | Sí, con un aviso fijo |

## 5. Dirección visual: A · Protocolo

La pantalla se comporta como la hoja de registro. **El color dice quién puso el dato:** negro, impreso en el manual; azul bolígrafo, anotado por ti; recuadro, calculado por la aplicación. El rojo es solo para erratas y correcciones: nunca califica a la persona.

| | Papel | Casilla | Impreso | Anotado por ti | Errata | Secundario |
|---|---|---|---|---|---|---|
| Claro | #F6F8F8 | #FFFFFF | #1A1E21 | #1F3FA8 | #B42318 | #536067 |
| Oscuro | #14181B | #1C2226 | #E9EDEE | #A9BCFF | #FFA398 | #A7B2B7 |

Contraste mínimo calculado de estos textos sobre papel o casilla: 6.1 a 1 (AA pide 4.5).

- **Tipografía:** una sola familia variable, Archivo. La jerarquía sale del ancho y del peso: condensada en las 45 columnas del perfil, normal al leer. Cifras tabulares.
- **Retícula:** casillas de línea fina y una columna fija a la derecha, «De dónde sale». Aprender usa la misma retícula con una sola columna y más blanco, porque este sistema tiende a ser denso.
- **Rasgo propio:** las cuatro marcas del registro de cartas son los signos de toda la aplicación: círculo, paso actual; diagonal, correcto; subrayado, coincidencia adicional; X, incorrecto. Al usarla aprendes a leer el protocolo.
- **Bandas de resultado:** el nivel se escribe siempre con palabras y se lee por posición en la escala, sin depender del color. El perfil para imprimir conserva los verdes del original con rótulos añadidos: entre verdes vecinos el contraste es de solo 1.2 a 1, y el más pálido es el severo.

```
 P-014 · 55 años · escolaridad 17        A-9 y B-10 · 31-55 / 10-24
 ─────────────────────────┬─────────┬────────┬─────────────────────
 ORBITOMEDIAL             │ Natural │ Código │ De dónde sale
 Laberintos, atravesar    │  3      │   1    │ A-9: «>2» es 1
 Cartas, mantenimiento    │  0      │   5    │ A-9: «0» es 5
 Stroop A, aciertos       │  81     │   –    │ natural directa
 ─────────────────────────┴─────────┴────────┴─────────────────────
                          Suma 193  →  [ 85 ]  Normal
```

Descartada: B · Atlas, una lámina a una tinta con tramas por área al modo de Brodmann (1909), más apta para estudiar que para registrar.

## 6. Fases

| Fase | Entrega | Cambio respecto de tu lista |
|---|---|---|
| 1 | Repositorio privado y Vercel protegido, con página vacía | – |
| 2 | Motor, pruebas y tabla paso a paso del caso del manual | – |
| 3 | Modo rápido, Resultados y primera publicación real | + copia de seguridad y lanzador de Windows |
| 4 | Laberintos y Clasificación de cartas: ficha y tres niveles | + sus reglas en el motor |
| 5 | Las otras 13 en cuatro tandas: Señalamiento, Visoespacial, Ordenamiento · Resta, Suma, Stroop A y B · Semánticas, Fluidez, Refranes · Juego de cartas, Hanoi, Metamemoria | + sus reglas en el motor |
| 6 | Registro detallado en las evaluaciones | Solo pantallas |
| 7 | Tarjetas, preguntas, laboratorio y simulacro | – |
| 8 | Aplicar | – |
| 9 | Interpretación e informe | – |
| 10 | Uso sin internet, accesibilidad, comprobación de acceso y guía | La copia de seguridad ya existe |

### Fase 1, paso a paso
1. Te muestro el formulario para crear `banfe2-plataforma`, privado. Lo creas tú, con tu cuenta.
2. Compruebo que es privado. Si no lo es, me detengo.
3. Subo a `main` una página vacía: `CLAUDE.md`, `.gitignore`, `vercel.json` (noindex), `index.html`, `src/main.tsx`, `public/prueba.txt` y `scripts/revisar-antes-de-subir.mjs`, que busca claves, evaluaciones exportadas y archivos de `material/`. Una rama de prueba genera la vista previa. El sitio no lleva nada de la BANFE.
4. Importas el repositorio en Vercel y activas *Vercel Authentication* con alcance *All Deployments*. Te guío pantalla por pantalla. El conector de Vercel para Claude, si lo activas, me deja ver el estado de los despliegues.
5. Comprobamos sin sesión la página y `prueba.txt`, en producción y en vista previa. Los cuatro deben pedir inicio de sesión. Para probarlo desde aquí te pediré permiso de red para esas direcciones exactas; si prefieres no darlo, lo haces tú en una ventana de incógnito.
6. Me detengo. El contenido real entra en la fase 3 y solo si el paso 5 pasó.

## 7. Verificación

- **Fase 1:** `private: true` antes del primer push; los cuatro accesos sin sesión, rechazados; consola sin errores.
- **Fase 2:** 33 casos y caso del manual exactos, más su segundo aviso (con 80 aciertos en Stroop B: OM 189→73, total 360→54). Una prueba por cada una de las 16 erratas de las tablas A y B, por cada valor sin código, por cada caso límite y por cada ejemplo de tu sección 3.
- **Desde la fase 3:** Playwright recorre crear evaluación → resultado → cadena del número → exportar e importar, en tamaño de computadora y de tableta, en claro y oscuro. Reviso contraste, teclado, impresión A4 y consola.
- **Fases 4 a 7:** una prueba por ejemplo de práctica y la prueba de fidelidad de las citas.
- **Antes de cada push**, la revisión de claves y datos personales. **En cada publicación**, el acceso sin sesión.

## 8. Lo que no pude comprobar

- **Vercel.** Su registro de cambios anuncia que desde el 9 de septiembre de 2026 *All Deployments* no tiene costo en ningún plan, y su documentación coincide. Otra guía suya todavía dice Pro y Enterprise. Lo leí a través del buscador, porque este entorno no abre vercel.com. Tu panel decide en la fase 1: si la opción no aparece, me detengo.
- **Autor de los commits.** En el plan gratuito, Vercel publica un repositorio privado solo si el autor del commit es el dueño de la cuenta. Un sitio externo afirma que un coautor también puede bloquearlo. Se prueba con la página vacía. Si ocurre, tú fusionas cada fase desde GitHub.
- **Lanzador de Windows.** Aquí no hay Windows: lo pruebas tú en la fase 3.
- **Perfiles.** Coinciden con tu Word, pero el propio JSON advierte que nunca se cotejaron con un original.
- **`material/`.** No se sube a git y este contenedor es temporal: en una sesión nueva tendrás que adjuntarlo otra vez si necesito los originales.

Para su fase dejo una pregunta: si tus 64 tarjetas físicas siguen el orden del Word, en el modo detallado bastará marcar el montón y la aplicación deducirá C, F, N u O (fase 6).

**Fuentes:** [cambio de septiembre de 2026](https://vercel.com/changelog/protect-production-deployments-for-free-on-every-plan) · [precios de la protección](https://vercel.com/docs/deployment-protection/usage-and-pricing) · [guía que discrepa](https://examples.vercel.com/kb/guide/how-do-i-add-password-protection-to-my-vercel-deployment) · [autor del commit en el plan gratuito](https://vercel.com/docs/git) · [bloqueo por coautor, sitio externo](https://www.opentoolslibrary.com/guides/ai-coding-assistant-co-author-vercel-deployment-blocked) · Brodmann, K. (1909). *Vergleichende Lokalisationslehre der Grosshirnrinde*. Leipzig: Barth. · Manual BANFE-2, cap. 4.
