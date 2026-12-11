# Miguel Bellido AI — Centro de Operaciones

Panel de control de una agencia de agentes de IA. La vista principal es una
oficina 3D isométrica con ocho salas, cada una con su agente trabajando, y un
núcleo central («Cerebro Obsidian») que representa la memoria compartida.

Alrededor de la escena: barra lateral de navegación, pestañas de la agencia,
reloj en vivo, actividad en tiempo real, proyectos activos y estado del equipo.
Las vistas de Equipo IA, Proyectos, Tareas, Cerebro, Calendario, Archivos,
Analítica y Ajustes son funcionales (los toggles, las tarjetas del kanban y las
notas del Cerebro responden).

## Cerebro: vault real de Obsidian

En **Cerebro → Conectar vault de Obsidian** eliges la carpeta de tu vault. La app
lee los `.md` en local (File System Access API; en navegadores sin ella usa el
selector de carpeta clásico) y construye el índice en memoria: títulos, carpetas,
etiquetas (frontmatter e `#inline`), enlaces `[[wikilink]]`, extractos y fechas.
No se sube nada a ningún servidor. Límites: 600 notas y 6 niveles de carpetas por
indexación; se ignoran `.obsidian/`, ocultos y `node_modules/`.

## Cuentas y modelos

En **Ajustes → Cuentas y modelos** están tus cinco proveedores: Claude Pro,
Gemini Pro, Codex Pro, Freebuff y OpenCode.

Una suscripción Pro no se puede consumir desde un navegador: las credenciales
viven en el CLI de cada proveedor. Por eso el proyecto incluye un **puente
local** que sí puede usarlas:

```sh
npm run bridge        # http://127.0.0.1:8787
```

El puente ([scripts/bridge.mjs](scripts/bridge.mjs)) abre `GET /health` y
`POST /v1/chat` escuchando solo en `127.0.0.1`, y resuelve cada proveedor en este
orden:

1. **Su CLI ya autenticado** (`claude`, `gemini`, `codex`, `opencode`, `freebuff`
   en el PATH): usa tu plan Pro tal cual está iniciado en la terminal.
2. **Su API key**, leída del entorno o de un `.bridge.env` local
   (`ANTHROPIC_API_KEY`, `GEMINI_API_KEY`, `OPENAI_API_KEY`).

Si no hay ninguna de las dos, la tarjeta lo dice y no se inventa respuestas. El
puerto se puede cambiar con `BRIDGE_PORT=9000`; en Ajustes se escribe la URL del
puente y **Probar conexión** muestra qué cuentas ve, mientras que **Probar
modelo** lanza una invocación real de ida y vuelta.

Las claves que escribas en el formulario viven solo en memoria de la pestaña:
no se guardan en `localStorage` ni se envían a ningún sitio. El puente tampoco
guarda nada: lee el entorno del proceso.

## Desplegar en Vercel (acceso privado)

El build es estático (`dist/client`), así que Vercel lo sirve tal cual y
[middleware.ts](middleware.ts) pone la puerta delante con HTTP Basic: un usuario
y una clave, sin base de datos ni servicio de auth de terceros. Funciona en el
plan gratuito (la protección por contraseña nativa de Vercel es de pago).

```sh
npx vercel                                    # enlaza el proyecto
npx vercel env add APP_USER production        # tu usuario
npx vercel env add APP_PASSWORD production    # una clave larga
npx vercel --prod
```

Las variables también se pueden poner en Vercel → Settings → Environment
Variables (añádelas a Preview si quieres probar antes de producción). Sin ellas
el sitio responde 503: cerrado, nunca abierto. [vercel.json](vercel.json) define
`outputDirectory`, la reescritura SPA y el `proxy.entrypoint` que activa el
middleware; el middleware también cubre los assets, no solo el HTML.

Qué sigue funcionando en el dominio desplegado:

- La interfaz completa y el Cerebro: el selector de carpeta lee tu vault local
  (HTTPS es contexto seguro, la API de archivos está disponible). Sigue sin
  recordar la carpeta entre recargas.
- Las cuentas Pro, **solo desde tu ordenador y con el puente arrancado**
  (`npm run bridge`): el panel busca `http://127.0.0.1:8787`, que es tu máquina,
  no el servidor. Desde el móvil o desde otro equipo no hay puente.

Lo que no existe en el despliegue: no hay backend ni base de datos, así que las
tareas, proyectos y notas de la sesión se pierden al recargar, y las rutas
`/api/*` del Worker de Cloudflare no están (ese Worker no se despliega en
Vercel).

## Ejecutarlo

```sh
bun install        # o npm install
bun run dev        # http://localhost:5173 (Vite + el Worker en workerd)
bun run build      # dist/client (assets) + dist/saas_landing/index.js (Worker)
```

## Estructura

- `src/dashboard/data.ts` — todo el contenido: agentes, proyectos, actividad,
  tareas, notas del Cerebro, calendario, archivos y KPIs. Empieza por aquí.
- `src/dashboard/obsidian.ts` — lectura, parseo e índice del vault real.
- `src/dashboard/providers.ts` — catálogo de cuentas/modelos, test del puente e
  invocación de prueba.
- `scripts/bridge.mjs` — puente local que conecta las cuentas Pro (CLI o API
  key) con el panel. No forma parte del build: se ejecuta aparte.
- `src/dashboard/Dashboard.tsx` — shell y navegación; `Sidebar`, `TopBar`,
  `RightRail` y `OfficeScene` son sus piezas.
- `src/dashboard/views.tsx` — el resto de vistas de la agencia.
- `src/dashboard/scene/engine.tsx` — mini motor 3D sobre SVG: cámara en
  perspectiva, cajas con caras sombreadas, discos proyectados y orden de
  pintado por profundidad.
- `src/dashboard/scene/office.tsx` — la oficina: salas, escritorios, monitores,
  personajes, plantas, el cerebro central y el lounge.
- `src/styles.css` — tokens del tema oscuro (azul noche, violeta, menta).

### Editar la oficina

Cada agente declara su sala en `src/dashboard/data.ts` (`room: { x, y, w, d,
desk }` en unidades de la planta de 1000 × 760). La cámara del motor está en
`engine.tsx` (`CAM`, `TARGET`, `FOCAL`, `CX`/`CY`); los adornos de cada sala
(escritorio, silla, agente, estantería, lámpara, plantas) se generan en
`scene/office.tsx`.

## Notas

- El antiguo landing de Pedix sigue en `src/sections/` y `src/content.ts`, sin
  uso. Se puede borrar sin afectar a la aplicación.
- `src/worker/index.ts` expone `/api/health` y `/api/subscribe`.
- El despliegue usa `deploy.json`; tras `bun run build` se publica con el tool
  `sites_deploy`.
