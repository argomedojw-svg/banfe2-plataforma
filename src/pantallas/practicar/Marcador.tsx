import { LETRAS, type Letra } from '../../motor'
import {
  NOMBRE_DE_CRITERIO,
  type FilaDeMarcas,
  type Respuesta,
  type SignoDeLetra,
} from '../../practica/cartas/marcas'
import { Marca } from '../../ui/Marca'
import { LetraMarcada } from '../estudio/HojaDeCartas'

/** «Otro» nunca es el criterio ni coincide con él: solo se tacha. */
const SIGNOS: readonly { signo: 'circulo' | SignoDeLetra; nombre: string }[] = [
  { signo: 'circulo', nombre: 'Círculo' },
  { signo: 'diagonal', nombre: 'Diagonal' },
  { signo: 'subrayado', nombre: 'Subrayado' },
  { signo: 'equis', nombre: 'X' },
]

/** Pone o quita un signo. En una letra cabe uno de los tres, además del círculo. */
function alternar(
  marcas: FilaDeMarcas,
  letra: Letra,
  signo: 'circulo' | SignoDeLetra,
): FilaDeMarcas {
  if (signo === 'circulo') return { ...marcas, circulo: marcas.circulo === letra ? null : letra }
  const { [letra]: puesto, ...otros } = marcas.signos
  return { ...marcas, signos: puesto === signo ? otros : { ...otros, [letra]: signo } }
}

/** La fila de una carta: se marcan las letras y se responde a la persona. */
export function Marcador({
  numero,
  marcas,
  alMarcar,
  alResponder,
}: {
  numero: number
  marcas: FilaDeMarcas
  alMarcar: (marcas: FilaDeMarcas) => void
  alResponder: (respuesta: Respuesta) => void
}) {
  return (
    <div className="marcador">
      <div className="marcador-letras" role="group" aria-label={`Fila de la carta ${numero}`}>
        {LETRAS.map((letra) => (
          <fieldset key={letra} data-otro={letra === 'O' || undefined}>
            <legend>
              <span className="marcador-letra">
                <LetraMarcada letra={letra} marcas={marcas} />
              </span>
              <span className="nota">{NOMBRE_DE_CRITERIO[letra]}</span>
            </legend>
            {SIGNOS.filter(({ signo }) => letra !== 'O' || signo === 'equis').map(
              ({ signo, nombre }) => (
                <button
                  key={signo}
                  type="button"
                  aria-label={`${nombre} en ${letra}`}
                  title={nombre}
                  aria-pressed={
                    signo === 'circulo' ? marcas.circulo === letra : marcas.signos[letra] === signo
                  }
                  onClick={() => alMarcar(alternar(marcas, letra, signo))}
                >
                  <Marca signos={[signo]}>
                    <span className="hueco-de-signo" />
                  </Marca>
                </button>
              ),
            )}
          </fieldset>
        ))}
      </div>
      <div className="botones">
        <button type="button" className="boton" onClick={() => alResponder('nada')}>
          No decir nada
        </button>
        <button type="button" className="boton" onClick={() => alResponder('incorrecto')}>
          Decir «incorrecto»
        </button>
      </div>
    </div>
  )
}
