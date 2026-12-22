import { leerEntorno, NOMBRE_ENTORNO } from './entorno'

/** Página provisional de la fase 1. Solo sirve para comprobar quién puede entrar. */
export function PaginaDePrueba() {
  const entorno = leerEntorno(__ENTORNO_VERCEL__)
  return (
    <main>
      <h1>Página de prueba</h1>
      <p>Está vacía a propósito. Sirve para comprobar quién puede entrar.</p>
      <p className="aviso">
        {entorno === 'local'
          ? 'Esta es la copia local, sin inicio de sesión. La protección se comprueba en las direcciones de Vercel.'
          : 'Si la ves sin haber iniciado sesión en Vercel, la protección no está activa.'}
      </p>
      <dl>
        <div>
          <dt>Dirección</dt>
          <dd>{NOMBRE_ENTORNO[entorno]}</dd>
        </div>
        <div>
          <dt>Versión</dt>
          <dd>{__VERSION_COMPILADA__}</dd>
        </div>
        <div>
          <dt>Archivo interno</dt>
          <dd>
            <a href="/prueba.txt">prueba.txt</a>
          </dd>
        </div>
      </dl>
    </main>
  )
}
