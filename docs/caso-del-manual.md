# El caso del manual, paso a paso

Mujer de 55 años con 17 de escolaridad (manual, cap. 4, «Caso de estudio» y figura 4-1).
Le corresponde el grupo de 31 a 55 años con escolaridad 10 a 24: tablas A-9 y B-10.

Todos los números los calcula el motor. La columna «Manual» es lo que imprime la figura
4-1, y ✗ señala dónde no coincide. Si el cálculo cambia, `npm test` falla.

## Resultado

|  | Cuenta | Natural | Tabla B-10 | Nivel | Manual |
|---|---|---:|---:|---|---|
| Orbitomedial | su subtotal | 193 | **85** | Normal | 193 → 85 |
| Prefrontal anterior | su subtotal | 18 | **90** | Normal | 18 → 90 |
| Dorsolateral | 88 + 65 | 153 | **58** | Alteración severa | **152 → 58** ✗ |
| Total de la batería | 193 + 18 + 153 | 364 | **57** | Alteración severa | **363 → 56** ✗ |

## Orbitomedial

| Puntuación | Natural | Tabla A-9 | Suma | Acumulado | Manual |
|---|---:|---|---:|---:|---:|
| Laberintos. Atravesar | 3 | 2 o más → código 1 | 1 | 1 | 1 |
| Juego de cartas. Porcentaje de cartas de riesgo | 24 | 0 a 33 → código 5 | 5 | 6 | 5 |
| Juego de cartas. Puntuación total | 33 | 30 a 33 → código 4 | 4 | 10 | 4 |
| Stroop forma "A". Errores tipo Stroop | 3 | 3 o más → código 1 | 1 | 11 | 1 |
| Stroop forma "A". Tiempo | 61 | 1 a 86 → código 5 | 5 | 16 | 5 |
| Stroop forma "A". Aciertos | 81 | se suma sin codificar | 81 | 97 | 81 |
| Stroop forma "B". Errores tipo Stroop | 4 | 4 → código 2 | 2 | 99 | 2 |
| Stroop forma "B". Tiempo | 13 | 1 a 80 → código 5 | 5 | 104 | 5 |
| Stroop forma "B". Aciertos | 84 | se suma sin codificar | 84 | 188 | 84 |
| Clasificación de cartas. Errores de mantenimiento | 0 | 0 → código 5 | 5 | 193 | 5 |
| **Subtotal** |  |  | **193** |  | 193 |

## Prefrontal anterior

| Puntuación | Natural | Tabla A-9 | Suma | Acumulado | Manual |
|---|---:|---|---:|---:|---:|
| Clasificación semántica. Número de categorías abstractas | 4 | 3 a 4 → código 3 | 3 | 3 | 3 |
| Selección de refranes. Tiempo | 90 | 85 a 95 → código 4 | 4 | 7 | 4 |
| Selección de refranes. Aciertos | 4 | se suma sin codificar | 4 | 11 | 4 |
| Metamemoria. Errores negativos | 0 | 0 a 1 → código 5 | 5 | 16 | 5 |
| Metamemoria. Errores positivos | 5 | 5 a 6 → código 2 | 2 | 18 | 2 |
| **Subtotal** |  |  | **18** |  | 18 |

## Dorsolateral: memoria de trabajo

| Puntuación | Natural | Tabla A-9 | Suma | Acumulado | Manual |
|---|---:|---|---:|---:|---:|
| Señalamiento autodirigido. Perseveraciones | 6 | 6 a 7 → código 2 | 2 | 2 | **1** ✗ |
| Señalamiento autodirigido. Tiempo | 60 | 1 a 85 → código 5 | 5 | 7 | 5 |
| Señalamiento autodirigido. Aciertos | 19 | se suma sin codificar | 19 | 26 | 19 |
| Resta consecutiva "A". 40-3. Tiempo | 100 | 82 a 108 → código 2 | 2 | 28 | 2 |
| Resta consecutiva "A". 40-3. Aciertos | 11 | se suma sin codificar | 11 | 39 | 11 |
| Resta consecutiva "B". 100-7. Tiempo | 37 | 1 a 95 → código 5 | 5 | 44 | 5 |
| Resta consecutiva "B". 100-7. Aciertos | 12 | se suma sin codificar | 12 | 56 | 12 |
| Suma consecutiva. Tiempo | 31 | 1 a 47 → código 5 | 5 | 61 | 5 |
| Suma consecutiva. Aciertos | 20 | se suma sin codificar | 20 | 81 | 20 |
| Ordenamiento alfabético. Ensayo # 1 | 3 | 3 a 5 → código 1 | 1 | 82 | 1 |
| Ordenamiento alfabético. Ensayo # 2 | 0 | lista no lograda → código 0 | 0 | 82 | 0 |
| Ordenamiento alfabético. Ensayo # 3 | 0 | lista no lograda → código 0 | 0 | 82 | 0 |
| Memoria de trabajo visoespacial. Secuencia máxima | 1 | se suma sin codificar | 1 | 83 | 1 |
| Memoria de trabajo visoespacial. Perseveraciones | 3 | 1 o más → código 1 | 1 | 84 | 1 |
| Memoria de trabajo visoespacial. Errores de orden | 2 | 2 → código 4 | 4 | 88 | 4 |
| **Subtotal** |  |  | **88** |  | **87** ✗ |

## Dorsolateral: funciones ejecutivas

| Puntuación | Natural | Tabla A-9 | Suma | Acumulado | Manual |
|---|---:|---|---:|---:|---:|
| Laberintos. Planeación (sin salida) | 9 | 5 o más → código 1 | 1 | 1 | 1 |
| Laberintos. Tiempo | 56 | 46 a 64 → código 3 | 3 | 4 | 3 |
| Clasificación de cartas. Aciertos | 19 | se suma sin codificar | 19 | 23 | 19 |
| Clasificación de cartas. Perseveraciones | 20 | 20 o más → código 1 | 1 | 24 | 1 |
| Clasificación de cartas. Perseveraciones diferidas | 12 | 12 a 16 → código 2 | 2 | 26 | 2 |
| Clasificación de cartas. Tiempo | 270 | 1 a 367 → código 5 | 5 | 31 | 5 |
| Clasificación semántica. Total de categorías | 6 | 6 a 8 → código 3 | 3 | 34 | 3 |
| Clasificación semántica. Promedio total animales | 6 | 6 → código 4 | 4 | 38 | 4 |
| Clasificación semántica. Puntaje total | 16 | 16 a 21 → código 3 | 3 | 41 | 3 |
| Fluidez verbal. Aciertos | 10 | 7 a 12 → código 2 | 2 | 43 | 2 |
| Fluidez verbal. Perseveraciones | 4 | 4 → código 2 | 2 | 45 | 2 |
| Torre de Hanoi 3 discos. Movimientos | 10 | 7 a 10 → código 5 | 5 | 50 | 5 |
| Torre de Hanoi 3 discos. Tiempo | 20 | 1 a 49 → código 5 | 5 | 55 | 5 |
| Torre de Hanoi 4 discos. Movimientos | 15 | 14 a 27 → código 5 | 5 | 60 | 5 |
| Torre de Hanoi 4 discos. Tiempo | 32 | 1 a 82 → código 5 | 5 | 65 | 5 |
| **Subtotal** |  |  | **65** |  | 65 |

## Dónde se equivoca el manual

En Señalamiento autodirigido anota 6 perseveraciones y les da el código 1. Su propia tabla
A-9 da el código 2 a los valores 6 y 7. Ese punto sube el área dorsolateral de 152 a 153 y
el total de 363 a 364. Los niveles no cambian.

## Segundo aviso: Stroop B

La lámina tiene 84 palabras, así que 84 aciertos y 4 errores no pueden darse a la vez. No se
sabe cuál de los dos datos está mal. El motor avisa y calcula con lo escrito.

|  | Con 84 aciertos, como imprime el manual | Con 80 aciertos |
|---|---|---|
| Orbitomedial | 193 → 85, normal | 189 → 73, alteración leve-moderada |
| Total de la batería | 364 → 57, alteración severa | 360 → 54, alteración severa |

Cuatro aciertos cambian el nivel del área orbitomedial.

## ¿De dónde sale este número?

Así explica el motor cualquier puntuación. Ejemplo con «Laberintos. Atravesar»:

1. Puntuación natural: 3. *Registro de la evaluación*
2. 3 está en la celda «2 o más»: código 1. *Tabla A-9 (31 a 55 años, escolaridad 10 a 24)*
3. Orbitomedial: 28 de los códigos + 165 de las naturales directas = 193. *Protocolo, hoja de resumen*
4. 193 en la columna «Orbitomedial»: 85. *Tabla B-10 (31 a 55 años, escolaridad 10 a 24)*
5. Nivel: Normal (85 a 115). *Manual, cap. 4, «Cálculo de puntuaciones normalizadas»*
