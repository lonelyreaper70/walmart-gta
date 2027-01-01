# WALMART GTA

> Welcome to the wrong side of town.

A small, browser-based, 3D open-world sandbox for friends. The goal is to build a playful city to explore together, drive around, take on missions, and enjoy original arcade-style gameplay.

This is an independent fan-made project. It is not affiliated with Rockstar Games or Walmart, and it will use original branding, code, models, sounds, and other assets.

## First playable version

The first milestone is a **single-player vertical slice** that runs in a desktop browser:

- A cinematic title screen with Play, Settings, and Credits.
- A small 3D city block with roads, buildings, and basic environment lighting.
- A controllable third-person character and camera.
- At least one drivable vehicle with basic arcade handling.
- A simple HUD showing player status and in-game money.
- A clear loading and pause flow.

Multiplayer, a larger city, missions, progression, and additional gameplay systems come after this foundation is stable.

## Planned technology

- **Vite** — local development server and build tooling.
- **TypeScript** — application and game logic.
- **Three.js** — 3D rendering.
- **Rapier** — physics for movement and vehicles.
- **WebSockets** — planned real-time multiplayer transport, once the single-player loop works.

Exact library versions and architecture will be recorded in the project as implementation begins.

## Development principles

1. Build a small playable slice before expanding the map.
2. Keep gameplay systems modular: world, player, vehicles, UI, audio, and networking.
3. Prefer original or properly licensed assets.
4. Keep performance suitable for ordinary desktop browsers.
5. Make multiplayer a later milestone rather than blocking the first playable build.

## Roadmap

- [x] Create the project repository and initial plan.
- [ ] Add the Vite + TypeScript application scaffold.
- [ ] Build the title screen and navigation.
- [ ] Create the first 3D city block.
- [ ] Add player movement and camera controls.
- [ ] Add a drivable vehicle.
- [ ] Add the first HUD and pause menu.
- [ ] Prototype multiplayer after the core game loop is stable.

## Local development

The setup instructions will be added with the application scaffold.

## Project status

**Phase 1 — Foundation and planning.** This repository currently contains the project brief; playable features are not implemented yet.
