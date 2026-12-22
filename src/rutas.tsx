import { createHashRouter } from 'react-router'
import { Ajustes } from './pantallas/ajustes/Ajustes'
import { DatosDeEvaluacion, NuevaEvaluacion } from './pantallas/evaluaciones/Datos'
import { Evaluaciones } from './pantallas/evaluaciones/Evaluaciones'
import { Fallo, NoEncontrada } from './pantallas/Fallo'
import { Inicio } from './pantallas/Inicio'
import { Registro } from './pantallas/registro/Registro'
import { Comparacion } from './pantallas/resultados/Comparacion'
import { IndiceDeResultados } from './pantallas/resultados/IndiceDeResultados'
import { Resultado } from './pantallas/resultados/Resultado'
import { Marco } from './ui/Marco'

/** Con `#` la misma compilación sirve en Vercel y en local, sin reglas en el servidor. */
export const rutas = createHashRouter([
  {
    element: <Marco />,
    children: [
      {
        // Dentro del marco: si una pantalla falla, la navegación sigue ahí.
        errorElement: <Fallo />,
        children: [
          { path: '/', element: <Inicio /> },
          { path: '/evaluaciones', element: <Evaluaciones /> },
          { path: '/evaluaciones/nueva', element: <NuevaEvaluacion /> },
          { path: '/evaluaciones/:id', element: <Registro /> },
          { path: '/evaluaciones/:id/datos', element: <DatosDeEvaluacion /> },
          { path: '/resultados', element: <IndiceDeResultados /> },
          { path: '/resultados/:id', element: <Resultado /> },
          { path: '/resultados/:id/comparar/:otra', element: <Comparacion /> },
          { path: '/ajustes', element: <Ajustes /> },
          { path: '*', element: <NoEncontrada /> },
        ],
      },
    ],
  },
])
