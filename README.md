# Flip 7 · Contador de Puntos (PWA)

Aplicación web progresiva (PWA) hecha con **React + Vite + TypeScript + Tailwind CSS** para llevar el puntaje de partidas del juego de cartas **Flip 7**, lista para funcionar sin conexión y publicarse en **Cloudflare**.

## Funciones principales

- **Configuración de partida:** agregá y ordená los jugadores, elegí el puntaje objetivo (por defecto `200`).
- **Desarrollo de ronda:** muestra el repartidor rotativo destacado con borde dorado, el puntaje acumulado de cada jugador y permite marcar en tiempo real quién **Pasó** (no pide más cartas), quién **Voló** (0 pts) o quién logró **Flip 7**.
- **Conteo jugador a jugador:** selector visual de cartas numéricas (`0` a `12`), modificadores (`+2`, `+4`, `+6`, `+8`, `+10`), multiplicador `×2` (aplicado solo sobre las cartas numéricas, según las reglas oficiales), bonus automático **Flip 7 (+15)** al juntar 7 números distintos y modo de ingreso manual. Al confirmar la ronda, comienza automáticamente la siguiente.
- **Tabla total e historial:** ranking en vivo, barra de progreso hacia la meta, historial ronda por ronda con edición retroactiva y pantalla de ganador / desempate.
- **PWA offline-first:** instalable en iOS, Android y escritorio, con guardado automático en `localStorage`.

## Entorno con mise y pnpm

Las versiones de `node`, `pnpm` y Cloudflare CLI (`cf`, vía `npm:cf`) están gestionadas en [`mise.toml`](./mise.toml):

```bash
mise install
pnpm install
pnpm dev
```

Tests, chequeo de tipos y build de producción:

```bash
pnpm test
pnpm typecheck
pnpm build
pnpm preview
```

## Publicar en Cloudflare

El proyecto usa [`cloudflare.config.ts`](./cloudflare.config.ts) con Cloudflare Workers (Static Assets) y [`public/_headers`](./public/_headers) para cacheo del Service Worker y el manifest PWA.

- **Deploy a producción:**
  ```bash
  pnpm deploy
  ```
- **Deploy de preview:**
  ```bash
  pnpm deploy:preview
  ```
- **O conectado a Git (Cloudflare Workers Builds):** build command `pnpm build`, deploy command `cf deploy ./dist`.
