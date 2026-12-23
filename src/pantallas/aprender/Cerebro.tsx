import type { IdArea } from '../../contenido/areas'

interface Region {
  nombre: string
  /** A qué área de la batería pasa: orbital y medial forman una sola. */
  area: IdArea
  contorno: string
  rotulo: readonly [x: number, y: number]
}

interface Vista {
  nombre: string
  /** Lo que no es corteza prefrontal: va en gris, de atrás adelante. */
  resto: readonly string[]
  surcos: readonly string[]
  /** El cuerpo calloso, que separa la cara medial del centro del cerebro. */
  hueco?: string
  regiones: readonly Region[]
}

const ANTERIOR: Region = {
  nombre: 'Anterior',
  area: 'PFA',
  contorno: 'M66 55 C40 75 24 103 22 131 C22 145 32 153 50 157 L54 133 C52 107 56 80 66 55 Z',
  rotulo: [36, 36],
}

/** Esquema propio: la frente queda a la izquierda. Sitúa las regiones, no las mide. */
const VISTAS: readonly Vista[] = [
  {
    nombre: 'Por fuera',
    resto: [
      'M212 214 C214 228 211 238 208 250 L234 250 C236 240 239 232 243 224 Z',
      'M246 208 C272 202 300 190 318 177 C336 186 337 208 318 222 C296 238 262 238 246 226 C237 220 238 211 246 208 Z',
      'M150 22 C190 13 238 18 274 41 C310 64 336 102 339 136 C340 157 327 169 305 173 C288 180 270 193 240 203 C204 215 160 221 133 211 C108 201 97 185 104 171 C108 162 118 158 130 155 L139 142 C134 102 138 58 150 22 Z',
    ],
    surcos: [
      'M250 216 C274 217 300 208 322 194 M258 228 C282 229 304 221 322 208',
      'M130 155 C160 148 200 142 228 128 C241 121 249 111 253 100',
      'M207 18 C201 38 205 49 195 67 C185 85 189 97 179 113 C173 124 171 132 167 145',
      'M179 18 C175 40 173 55 167 73 C161 91 161 107 157 128',
      'M231 22 C229 42 227 57 219 75 C213 91 211 103 207 122',
      'M128 184 C160 180 204 171 240 151 C258 141 269 129 275 114',
      'M152 203 C190 201 232 190 270 169',
      'M240 68 C262 72 288 88 303 111',
      'M315 120 C321 132 323 144 319 157',
    ],
    regiones: [
      {
        nombre: 'Dorsolateral',
        area: 'DL',
        contorno:
          'M150 22 C118 26 88 37 66 55 C56 80 52 107 54 133 C82 131 112 135 139 142 C134 102 138 58 150 22 Z',
        rotulo: [96, 92],
      },
      ANTERIOR,
      {
        nombre: 'Orbital',
        area: 'OM',
        contorno: 'M54 133 L50 157 C78 164 106 162 130 155 L139 142 C112 135 82 131 54 133 Z',
        rotulo: [92, 152],
      },
    ],
  },
  {
    nombre: 'Por dentro, en la línea media',
    resto: [
      'M172 132 C163 146 160 158 162 174 C163 189 172 197 182 205 C190 219 192 235 190 250 L214 250 C216 235 216 221 214 205 C220 186 219 164 210 140 Z',
      'M222 168 C242 158 280 164 304 176 C324 188 326 210 307 224 C284 240 250 238 232 222 C218 210 214 188 222 168 Z',
      'M150 22 C190 13 238 18 274 41 C310 64 336 102 339 136 C340 157 327 169 305 173 C282 176 258 169 240 156 C230 149 220 143 208 141 L172 143 C154 146 138 151 124 157 L114 138 C98 128 92 112 104 98 C113 87 126 81 142 78 C136 58 140 40 150 22 Z',
    ],
    surcos: [
      'M232 190 C256 190 284 194 312 200 M236 206 C258 206 282 209 304 215 M238 176 C258 176 282 180 304 186',
      'M154 124 C160 111 186 109 199 119 C205 127 197 136 180 138 C164 140 150 136 154 124 Z',
      'M144 54 C178 45 214 54 231 66 C237 55 239 42 239 27',
      'M307 76 C293 98 277 117 252 135 C282 140 308 137 332 140',
    ],
    hueco:
      'M121 140 C102 131 92 112 104 98 C120 80 152 74 184 78 C212 82 233 98 235 118 C236 130 221 131 217 121 C211 106 197 98 176 95 C150 91 128 97 120 108 C114 118 120 127 129 133 Z',
    regiones: [
      {
        nombre: 'Medial',
        area: 'OM',
        contorno:
          'M150 22 C118 26 88 37 66 55 C56 80 52 107 54 133 C76 131 96 133 114 138 C98 128 92 112 104 98 C113 87 126 81 142 78 C136 58 140 40 150 22 Z',
        rotulo: [92, 78],
      },
      ANTERIOR,
      {
        nombre: 'Orbital',
        area: 'OM',
        contorno: 'M54 133 L50 157 C76 164 100 163 124 157 L114 138 C96 133 76 131 54 133 Z',
        rotulo: [86, 152],
      },
    ],
  },
]

/** Las regiones de la corteza prefrontal en las dos caras del cerebro. */
export function Cerebro({ elegida = null }: { elegida?: IdArea | null }) {
  return (
    <div className="cerebro">
      {VISTAS.map(({ nombre, resto, surcos, hueco, regiones }) => (
        <div key={nombre}>
          <svg
            viewBox="8 8 340 244"
            role="img"
            aria-label={`${nombre}: ${regiones.map((region) => region.nombre.toLowerCase()).join(', ')}`}
          >
            {resto.map((trazo) => (
              <path key={trazo} className="resto" d={trazo} />
            ))}
            {surcos.map((trazo) => (
              <path key={trazo} className="surco" d={trazo} />
            ))}
            {hueco && <path className="calloso" d={hueco} />}
            {/* Las elegidas, al final: su borde queda entero sobre el de las vecinas. */}
            {[...regiones]
              .sort((a, b) => Number(a.area === elegida) - Number(b.area === elegida))
              .map(({ nombre: region, area, contorno }) => (
                <path
                  key={region}
                  className="region"
                  data-elegida={area === elegida || undefined}
                  d={contorno}
                />
              ))}
            <path className="guia" d="M37 41 L42 90" />
            <circle className="punta" cx="42" cy="91" r="2.25" />
            {regiones.map(({ nombre: region, area, rotulo: [x, y] }) => (
              <text key={region} x={x} y={y} data-elegida={area === elegida || undefined}>
                {region}
              </text>
            ))}
          </svg>
          <p className="nota">{nombre}</p>
        </div>
      ))}
    </div>
  )
}
