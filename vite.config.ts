import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import type { IncomingMessage, ServerResponse } from 'node:http'

/**
 * Sirve /api/generate y /api/extract en `npm run dev`, con la misma firma
 * (req, res) que usan las funciones serverless de Vercel. Así el desarrollo
 * local no necesita `vercel dev` ni exponer la clave en el cliente.
 */
function apiDevServer(): Plugin {
  return {
    name: 'mentor-api-dev',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = (req.url ?? '').split('?')[0]
        if (url !== '/api/generate' && url !== '/api/extract') return next()
        try {
          const mod = await server.ssrLoadModule(url === '/api/generate' ? '/api/generate.ts' : '/api/extract.ts')
          const handler = mod.default as (req: IncomingMessage, res: ServerResponse) => Promise<void>
          await handler(req, res)
        } catch (error) {
          console.error('[api-dev]', error)
          if (!res.headersSent) res.statusCode = 500
          res.setHeader('content-type', 'application/json')
          res.end(JSON.stringify({ error: { code: 'dev_error', message: 'Fallo al cargar la función /api.' } }))
        }
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), apiDevServer()],
  server: { port: 5173, strictPort: false },
})
