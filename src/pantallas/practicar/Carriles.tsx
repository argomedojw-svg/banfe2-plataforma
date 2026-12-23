import { CITAS } from '../../contenido/citas'
import { REGLAS } from '../../contenido/reglas'
import { escribirFuente } from '../../contenido/tipos'
import type { Dicho, Paso, Razon } from '../../practica/tipos'
import { CitaPlegada, Literal, NotaDelHueco } from '../estudio/Citas'

function LoQueDice({ dicho }: { dicho: Dicho }) {
  switch (dicho.clase) {
    case 'silencio':
      return <p className="secundario">No dice nada.</p>
    case 'propio':
      return (
        <>
          <p>«{dicho.texto}»</p>
          <p className="nota">Ejemplo: el manual no da las palabras.</p>
        </>
      )
    case 'impreso':
      return (
        <>
          <p>«{dicho.texto}»</p>
          <p className="nota">Impreso. {escribirFuente(dicho.fuente)}</p>
        </>
      )
    case 'literal':
      return (
        <>
          <p>
            <Literal cita={dicho.cita} enVozAlta />
          </p>
          <p className="nota">Literal. {escribirFuente(CITAS[dicho.cita].fuente)}</p>
        </>
      )
  }
}

/** Un porqué con su origen: la regla del manual, un hueco o una nota didáctica. */
export function Porque({ razon }: { razon: Razon }) {
  return (
    <li>
      <p>
        {'silencio' in razon && <strong>El manual no lo indica. </strong>}
        {'nota' in razon && <strong>Nota didáctica. </strong>}
        {razon.texto}
      </p>
      {'regla' in razon && <CitaPlegada cita={REGLAS[razon.regla].cita} />}
      {'cita' in razon && <CitaPlegada cita={razon.cita} />}
      {'silencio' in razon && <NotaDelHueco silencio={razon.silencio} />}
    </li>
  )
}

/** Un paso del guion: lo que se dice, lo que se hace, lo que se anota y por qué. */
export function Carriles({ paso, callado = false }: { paso: Paso<unknown>; callado?: boolean }) {
  const { dice, hace, anota, razones } = paso
  const dichos = [dice ?? []].flat()
  return (
    <dl className="carriles" aria-live={callado ? 'off' : 'polite'}>
      <div>
        <dt>Dice el evaluador</dt>
        <dd>
          {dichos.length === 0 && <p className="secundario">–</p>}
          {dichos.map((dicho, i) => (
            <LoQueDice key={i} dicho={dicho} />
          ))}
        </dd>
      </div>
      <div>
        <dt>Hace la persona</dt>
        <dd>
          <p className={hace ? undefined : 'secundario'}>{hace ?? '–'}</p>
        </dd>
      </div>
      <div>
        <dt>Anota el evaluador</dt>
        <dd>
          <p className={anota ? 'anotado' : 'secundario'}>{anota ?? '–'}</p>
        </dd>
      </div>
      <div>
        <dt>Por qué</dt>
        <dd>
          <ul className="razones">
            {razones.map((razon) => (
              <Porque key={razon.texto} razon={razon} />
            ))}
          </ul>
        </dd>
      </div>
    </dl>
  )
}
