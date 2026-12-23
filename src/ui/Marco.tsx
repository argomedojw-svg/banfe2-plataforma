import { useRef } from 'react'
import { NavLink, Outlet, ScrollRestoration } from 'react-router'
import { DIRECCION_DE_PRODUCCION, ENTORNO } from '../entorno'
import { Marca } from './Marca'

type Modulo = { nombre: string } & ({ ruta: string } | { fase: number })

const MODULOS: readonly Modulo[] = [
  { nombre: 'Inicio', ruta: '/' },
  { nombre: 'Aprender', ruta: '/aprender' },
  { nombre: 'Practicar', ruta: '/practicar' },
  { nombre: 'Aplicar', fase: 8 },
  { nombre: 'Evaluaciones', ruta: '/evaluaciones' },
  { nombre: 'Resultados', ruta: '/resultados' },
  { nombre: 'Ajustes', ruta: '/ajustes' },
]

function EnlaceDeModulo({ nombre, ruta }: { nombre: string; ruta: string }) {
  return (
    <NavLink to={ruta} end={ruta === '/'}>
      {({ isActive }) => <Marca signos={isActive ? ['circulo'] : []}>{nombre}</Marca>}
    </NavLink>
  )
}

/** En la vista previa y en la copia local los datos van a otro almacén: se avisa siempre. */
function AvisoDeEntorno() {
  if (ENTORNO === 'produccion') return null
  return (
    <aside className="entorno no-imprimir" aria-label="Dónde se guardan los datos">
      {ENTORNO === 'vista-previa' ? (
        <p>
          <strong>Vista previa.</strong> Usa solo datos inventados. Las evaluaciones reales van en{' '}
          <a href={DIRECCION_DE_PRODUCCION}>la dirección de producción</a>.
        </p>
      ) : (
        <p>
          <strong>Copia local.</strong> Tiene su propio almacén. Para pasar evaluaciones a otra
          dirección, usa una copia de seguridad.
        </p>
      )}
    </aside>
  )
}

export function Marco() {
  const contenido = useRef<HTMLElement>(null)
  return (
    <>
      <button className="salto" type="button" onClick={() => contenido.current?.focus()}>
        Saltar al contenido
      </button>
      <header className="cabecera no-imprimir">
        <span className="rotulo">BANFE-2</span>
        <nav aria-label="Principal">
          <ul>
            {MODULOS.map((modulo) => (
              <li key={modulo.nombre}>
                {'ruta' in modulo ? (
                  <EnlaceDeModulo {...modulo} />
                ) : (
                  <span className="por-llegar">
                    {modulo.nombre} <small>fase {modulo.fase}</small>
                  </span>
                )}
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <AvisoDeEntorno />
      <main ref={contenido} tabIndex={-1}>
        <Outlet />
      </main>
      <ScrollRestoration />
    </>
  )
}
