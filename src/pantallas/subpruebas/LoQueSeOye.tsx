import type { CSSProperties } from 'react'
import type { MesaDeVoz } from '../../practica/voz'

/** La mesa de una tarea sin lámina: lo que lee el evaluador y lo que contesta la persona. */
export function LoQueSeOye({ mesa: { lee, dice, aparte, hace, alPaso } }: { mesa: MesaDeVoz }) {
  if (lee.length + dice.length === 0 && !aparte && !hace) {
    return (
      <p className="ultima-palabra secundario">
        <span className="solo-lector">Nadie habla.</span>
        <span aria-hidden="true">…</span>
      </p>
    )
  }
  if (alPaso) {
    return (
      <div className="oido" data-al-paso role="status">
        {/* Con su número: dos palabras iguales seguidas también se tienen que notar. */}
        <p key={dice.length} className="ultima-palabra">
          {aparte ? `«${aparte}»` : (hace ?? dice.at(-1))}
        </p>
      </div>
    )
  }
  return (
    <div className="oido" data-solo={lee.length === 0 || undefined}>
      {lee.length > 0 && (
        <div>
          <p className="rotulo-de-bloque">Lee el evaluador</p>
          <ol className="palabras">
            {lee.map((palabra) => (
              <li key={palabra}>{palabra}</li>
            ))}
          </ol>
        </div>
      )}
      {hace && (
        <div>
          <p className="rotulo-de-bloque">Hace la persona</p>
          <p className="aparte">{hace}</p>
        </div>
      )}
      {(dice.length > 0 || aparte) && (
        <div>
          <p className="rotulo-de-bloque">Dice la persona</p>
          {aparte && <p className="aparte">«{aparte}»</p>}
          <ol className="palabras palabras-dichas" key={dice.join()}>
            {dice.map((palabra, i) => (
              <li key={`${i}-${palabra}`} style={{ '--turno': i } as CSSProperties}>
                {palabra}
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  )
}
