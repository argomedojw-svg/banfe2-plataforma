import { LINEAS_DE_FLUIDEZ } from '../../../motor'
import { buscarCaso } from '../../../practica/casos'
import { FLUIDEZ } from '../../../practica/fluidez'
import { lineasDe } from '../../../practica/fluidez/hoja'
import { LineasDeVerbos } from '../../subpruebas/fluidez'
import { Simulado } from './Simulado'

const SIMON = buscarCaso(FLUIDEZ.casos, 'simon')

/** Lo mismo que dice a los 7 años, calificado con otra edad. */
const conEdad = (edad: number) => lineasDe({ ...SIMON, persona: { ...SIMON.persona, edad } })

export const FIGURAS_DE_FLUIDEZ = {
  'fluidez-hoja': () => (
    <>
      <Simulado />
      <LineasDeVerbos
        cuantas={LINEAS_DE_FLUIDEZ}
        lineas={lineasDe(SIMON).map((una) => ({ ...una, marca: null }))}
      />
    </>
  ),
  'fluidez-edades': () => (
    <>
      <Simulado />
      <div className="dos-edades">
        {[7, 12].map((edad) => (
          <section key={edad} aria-label={`A los ${edad} años`}>
            <p className="titulo-de-lista">A los {edad} años</p>
            <LineasDeVerbos cuantas={0} lineas={conEdad(edad)} />
          </section>
        ))}
      </div>
      <p className="nota">P, perseveración. I, intrusión. −, el manual no lo indica.</p>
    </>
  ),
}
