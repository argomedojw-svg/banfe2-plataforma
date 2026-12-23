import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import { tienda, tiendaDelEjemplo } from './almacen'
// Primero lo común, en este orden. Cada pantalla trae después los suyos y puede ajustarlo.
import './base.css'
import './ui/marco.css'
import './ui/piezas.css'
import './ui/escala.css'
import { estudio } from './estudio'
import { rutas } from './rutas'
import { aplicarTema, leerTema } from './ui/tema'

const raiz = document.getElementById('raiz')
if (!raiz) throw new Error('Falta el elemento #raiz en index.html')

aplicarTema(leerTema())
void tienda.iniciar()
void tiendaDelEjemplo.iniciar()
void estudio.iniciar()

createRoot(raiz).render(
  <StrictMode>
    <RouterProvider router={rutas} />
  </StrictMode>,
)
