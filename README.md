# Magnet Mayhem: Infinite Run

An endless 3D magnetic survival runner built with React, TypeScript, Three.js, Vite and Tailwind CSS.

**Play:** https://yuanjing-sudo.github.io/Magnetic-mayhem-/

## Gameplay

Use magnetic attraction and repulsion to collect metallic objects, control threats and survive an endlessly generated run. The project includes procedural environments, obstacles, enemy and boss patterns, missions, upgrades, cosmetics, achievements, run history, replay/telemetry systems, and a magnetic physics lab.

## Controls

The in-game tutorial and settings explain the available controls. Keyboard and touch interactions are supported by the game UI; use the on-screen controls where available on mobile.

## Run locally

Requirements: Bun (recommended; the repository includes `bun.lock`).

```bash
bun install --frozen-lockfile
bun run dev
```

Open the local URL printed by Vite.

## Production build

```bash
bun run lint
bun run build
bun run preview
```

## GitHub Pages deployment

Every push to `main` runs the GitHub Actions workflow in `.github/workflows/pages.yml`. It installs the locked dependencies, type-checks the complete TypeScript project, builds the production site, and deploys the resulting `dist/` directory to GitHub Pages.

The Vite base path is configured for this repository's project Pages URL: `/Magnetic-mayhem-/`.

## Project structure

- `src/App.tsx` — application shell and screen flow
- `src/components/` — HUD, menus, shop, missions, stats, training and physics lab
- `src/game/` — 3D engine, player, physics, world generation, progression, saves, audio and replay systems
- `src/index.css` — global styling and design tokens

All existing source modules are retained. The Pages workflow deploys the built application; it does not replace or remove the source code in this repository.
