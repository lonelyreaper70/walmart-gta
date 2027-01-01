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
| Mouse | Click the game view to capture pointer; move to orbit camera |
| Mouse wheel | Adjust chase-camera distance |

## Roadmap

- [x] Repository brief and project structure.
- [x] Vite + TypeScript + Three.js scaffold.
- [x] Cinematic title screen and navigation.
- [x] Procedural starter city.
- [x] Arcade driving and chase camera.
- [x] HUD, cash pickups, and pause menu.
- [x] Basic building collision response and camera orbit/zoom.
- [ ] Improved vehicle handling, suspension, and road-edge collision polish.
- [ ] Audio, minimap, and more city districts.
- [ ] Mission and progression systems.
- [ ] Multiplayer prototype after the single-player loop is stable.

## Project status

**Single-player prototype in active development.** Core driving, collectible pickups, a chase camera, and basic building collision response are implemented. This has not yet been validated in a production browser build; deployment and hands-on testing are still required.
