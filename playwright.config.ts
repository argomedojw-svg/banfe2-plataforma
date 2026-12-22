import { defineConfig } from '@playwright/test'

const DIRECCION = 'http://localhost:4173'

/** Recorridos en un navegador real sobre la aplicación compilada, con las cabeceras de Vercel. */
export default defineConfig({
  testDir: 'pruebas/recorridos',
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL: DIRECCION,
    locale: 'es-PE',
    timezoneId: 'America/Lima',
    // En Windows sirve el Edge que ya viene instalado: no hace falta descargar otro navegador.
    ...(process.platform === 'win32' && { channel: 'msedge' }),
  },
  projects: [
    { name: 'computadora', use: { viewport: { width: 1440, height: 900 } } },
    {
      name: 'tableta',
      use: { viewport: { width: 820, height: 1180 }, hasTouch: true, colorScheme: 'dark' },
    },
  ],
  webServer: {
    command: 'npm run build && npm run preview -- --port 4173 --strictPort',
    url: DIRECCION,
    reuseExistingServer: false,
  },
})
