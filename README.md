# WALMART GTA

> Welcome to the wrong side of town.

A browser-based 3D open-world driving sandbox for friends. Explore an original city, cruise around, collect cash drops, and discover the neighbourhood.

This is an independent project with original branding and generated geometry. It is not affiliated with Rockstar Games or Walmart.

## Current playable prototype

- Cinematic title screen with Play, Settings, and Credits.
- Procedurally generated 3D city blocks, roads, buildings, sidewalks, and trees.
- Third-person chase camera.
- Arcade-style drivable car with steering, braking, and boost.
- HUD with wallet, neighbourhood, speed, and an objective.
- Collectible cash drops.
- Pause and return-to-menu flow.

The current build is a small single-player prototype. It is not a finished open-world game; multiplayer, larger environments, missions, and persistence are future milestones.

## Technology

- **Vite** — development server and production build.
- **TypeScript** — game logic.
- **Three.js** — 3D rendering and procedural environment.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. To make a production build:

```bash
npm run build
npm run preview
```

## Controls

| Input | Action |
|---|---|
| W / Up | Accelerate |
| S / Down | Reverse |
| A / Left | Steer left |
| D / Right | Steer right |
| Space | Brake |
| Shift | Boost |
| Esc | Pause / resume |
| Mouse | Look around while pointer is locked |

## Roadmap

- [x] Repository brief and project structure.
- [x] Vite + TypeScript + Three.js scaffold.
- [x] Cinematic title screen and navigation.
- [x] Procedural starter city.
- [x] Arcade driving and chase camera.
- [x] HUD, cash pickups, and pause menu.
- [ ] Improved vehicle handling and world collisions.
- [ ] Audio, minimap, and more city districts.
- [ ] Mission and progression systems.
- [ ] Multiplayer prototype after the single-player loop is stable.

## Project status

**Phase 1 complete: first playable driving prototype committed.** The next step is testing the production build and connecting the Vercel project to this GitHub repository so pushes deploy automatically.
