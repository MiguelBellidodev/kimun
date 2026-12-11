# KIMÜN — Acompañamiento educativo

Sitio de KIMÜN: acompañamiento educativo de nivel inicial a secundario, en
Paseo Sala 320. Hecho con Vite, React y TypeScript, con Tailwind v4 y
framer-motion.

## Ejecutarlo

```sh
npm install
npm run dev        # http://127.0.0.1:5173
npm run build      # tsc --noEmit + vite build, sale en dist/
```

## Estructura

- `src/App.tsx` — compone las secciones, la barra de progreso y el botón de WhatsApp.
- `src/components/` — `Nav`, `Hero`, `About`, `Activities`, `Voices`, `Offer`, `Contact`, `Footer`.
- `src/styles.css` — tokens de color, animaciones y responsive.
- `src/lib/site.ts` — textos, imágenes, testimonios y datos de contacto.
- `public/img/` — fotos del sitio; `public/favicon.svg` — favicon de KIMÜN.

## Despliegue

El proyecto está enlazado a Vercel (`kimun`): cada push a `main` publica en
producción en https://kimun-five.vercel.app
