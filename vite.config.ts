import { readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

interface ConfigVercel {
  headers: { source: string; headers: { key: string; value: string }[] }[]
}

// `npm run preview` responde con las mismas cabeceras que Vercel: lo que se rompa por
// la política de seguridad se ve aquí antes de publicar.
const vercel = JSON.parse(
  readFileSync(new URL('./vercel.json', import.meta.url), 'utf8'),
) as ConfigVercel
const cabeceras = Object.fromEntries(
  vercel.headers.flatMap((regla) => regla.headers.map(({ key, value }) => [key, value])),
)

export default defineConfig({
  plugins: [react()],
  define: {
    __ENTORNO_VERCEL__: JSON.stringify(process.env.VERCEL_ENV ?? ''),
    __VERSION_COMPILADA__: JSON.stringify(
      process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? 'sin publicar',
    ),
  },
  build: {
    // Sin archivos incrustados como `data:`, que la política de seguridad bloquea.
    assetsInlineLimit: 0,
    sourcemap: false,
    chunkSizeWarningLimit: 600,
    rolldownOptions: {
      output: {
        // Los baremos van en un archivo con nombre fijo: así `npm run acceso` puede comprobar
        // en cada publicación que ese archivo pide inicio de sesión. Fuera de `assets/`,
        // donde el nombre cambia con el contenido y el navegador no vuelve a preguntar.
        codeSplitting: { groups: [{ name: 'baremos', test: /banfe2_datos\.json$/ }] },
        chunkFileNames: ({ name }) =>
          name === 'baremos' ? 'datos/baremos.js' : 'assets/[name]-[hash].js',
        // Lo mismo con las láminas: nombre fijo, para comprobar que piden inicio de sesión.
        assetFileNames: ({ names }) =>
          names.some((nombre) => nombre.startsWith('lamina-'))
            ? 'laminas/[name][extname]'
            : 'assets/[name]-[hash][extname]',
      },
    },
  },
  preview: { headers: cabeceras },
  test: {
    include: ['pruebas/**/*.test.ts'],
  },
})
