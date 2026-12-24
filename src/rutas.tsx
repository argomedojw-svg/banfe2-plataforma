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

/** Las pantallas de estudio llevan mucho texto: se descargan al abrir la primera. */
const deEstudio = (pantalla: keyof typeof import('./pantallas/estudio')) => ({
  lazy: async () => ({ Component: (await import('./pantallas/estudio'))[pantalla] }),
})

const deAplicar = (pantalla: keyof typeof import('./pantallas/aplicar')) => ({
  lazy: async () => ({ Component: (await import('./pantallas/aplicar'))[pantalla] }),
})

const deInforme = {
  lazy: async () => ({ Component: (await import('./pantallas/informe')).Informe }),
}

/** Con `#` la misma compilación sirve en Vercel y en local, sin reglas en el servidor. */
export const rutas = createHashRouter([
  {
    element: <Marco />,
    hydrateFallbackElement: <p role="status">Cargando…</p>,
    children: [
      {
        // Dentro del marco: si una pantalla falla, la navegación sigue ahí.
        errorElement: <Fallo />,
        children: [
          { path: '/', element: <Inicio /> },
          { path: '/aprender', ...deEstudio('Aprender') },
          { path: '/aprender/huecos', ...deEstudio('Huecos') },
          { path: '/aprender/tarjetas', ...deEstudio('Tarjetas') },
          { path: '/aprender/preguntas', ...deEstudio('Preguntas') },
          { path: '/aprender/teoria/:leccion', ...deEstudio('LeccionDeTeoria') },
          { path: '/aprender/:subprueba/:pantalla', ...deEstudio('FichaDeSubprueba') },
          { path: '/practicar', ...deEstudio('Practicar') },
          { path: '/practicar/repaso', ...deEstudio('Repaso') },
          { path: '/practicar/laboratorio', ...deEstudio('Laboratorio') },
          { path: '/practicar/laboratorio/:intento', ...deEstudio('ProtocoloDelLaboratorio') },
          { path: '/practicar/simulacro', ...deEstudio('Simulacro') },
          { path: '/practicar/simulacro/:persona', ...deEstudio('UnSimulacro') },
          { path: '/practicar/:subprueba', ...deEstudio('PracticaDeSubprueba') },
          { path: '/practicar/:subprueba/mesa', ...deEstudio('PrepararMesa') },
          { path: '/practicar/:subprueba/:caso/:nivel', ...deEstudio('Sesion') },
          { path: '/aplicar', ...deAplicar('Aplicar') },
          { path: '/aplicar/nueva', element: <NuevaEvaluacion key="aplicar" para="aplicar" /> },
          { path: '/aplicar/:id', ...deAplicar('UnaAplicacion') },
          { path: '/aplicar/:id/:subprueba', ...deAplicar('AplicarSubprueba') },
          { path: '/evaluaciones', element: <Evaluaciones /> },
          { path: '/evaluaciones/nueva', element: <NuevaEvaluacion /> },
          { path: '/evaluaciones/:id', element: <Registro /> },
          { path: '/evaluaciones/:id/datos', element: <DatosDeEvaluacion /> },
          { path: '/resultados', element: <IndiceDeResultados /> },
          { path: '/resultados/:id', element: <Resultado /> },
          { path: '/resultados/:id/informe', ...deInforme },
          { path: '/resultados/:id/comparar/:otra', element: <Comparacion /> },
          { path: '/ajustes', element: <Ajustes /> },
          { path: '*', element: <NoEncontrada /> },
        ],
      },
    ],
  },
])
