/** «A-9», «MP100-3»: un código con guion. */
const CODIGO = /(\b[A-Z]*\d*-\d+\b)/

/** El navegador puede cortar la línea en el guion de un código. Aquí van siempre enteros. */
export function SinPartir({ children }: { children: string }) {
  return children.split(CODIGO).map((parte, i) =>
    i % 2 === 1 ? (
      <span key={i} className="sin-partir">
        {parte}
      </span>
    ) : (
      parte
    ),
  )
}
