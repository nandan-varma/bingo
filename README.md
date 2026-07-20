# Bingo

A real-time, two-player Bingo game — create a game as host, share the game link, and play a turn-based round of Bingo against whoever joins.

## How it works

- The host creates a game (`pages/index.tsx`), which generates a new game ID and writes an initial game record to Firebase Realtime Database, then navigates to `/host/[id]`
- The guest opens the shared link and joins via `/join/[id]`, which adds their board to the same game record
- Both players' boards are generated deterministically from the game ID with a seeded shuffle (`seedrandom`) — `${gameId}-host` and `${gameId}-guest` each shuffle numbers 1-25 into a 5x5 board
- Turns, marked numbers, and game-over state all live in one shared Firebase Realtime Database record; both clients subscribe to the same `games/{gameId}` path via `onValue` and re-render as it changes
- Score is calculated client-side from completed lines (`calculateBingoLines`) against the shared marked-numbers list

## Getting started

```bash
npm install
npm run dev
```

Requires a Firebase project with Realtime Database enabled — set the config in `lib/firebase.ts`.

## Built with

- [Next.js](https://nextjs.org) (Pages Router)
- [Firebase Realtime Database](https://firebase.google.com/docs/database) — game state sync between host and guest
- `seedrandom` — deterministic per-player board generation from the game ID
- TypeScript
