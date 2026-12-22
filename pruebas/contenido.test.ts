import { expect, it } from 'vitest'
import { nombrarPuntuacion, SUBPRUEBAS } from '../src/contenido/subpruebas'
import { LISTA_DE_VARIABLES, VARIABLES } from '../src/motor'

it('las hojas de registro traen las 45 puntuaciones, cada una en su subprueba', () => {
  const registradas = SUBPRUEBAS.flatMap(({ numero, tareas }) =>
    tareas.flatMap(({ puntuaciones }) => puntuaciones.map(({ variable }) => ({ numero, variable }))),
  )
  expect(registradas.map(({ variable }) => variable).sort()).toEqual([...LISTA_DE_VARIABLES].sort())
  for (const { numero, variable } of registradas) {
    expect(VARIABLES[variable].subprueba, variable).toBe(numero)
  }
})

it('las 15 subpruebas van en el orden del protocolo', () => {
  expect(SUBPRUEBAS.map(({ numero }) => numero)).toEqual(Array.from({ length: 15 }, (_, i) => i + 1))
})

it('ninguna puntuación comparte nombre con otra', () => {
  expect(new Set(LISTA_DE_VARIABLES.map(nombrarPuntuacion)).size).toBe(45)
})
