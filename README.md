# Bingo

Play Bingo with a friend over a direct peer-to-peer connection - no backend server holds the game state. Create a game, share the link, and play a turn-based round of Bingo entirely over WebRTC.

## How it works

- The host generates a short game ID client-side (`src/pages/HomePage.tsx`) and navigates to `/host/[id]`; the guest opens the shared `/join/[id]` link
- The host creates an `RTCPeerConnection` and a data channel, and the guest connects to it - this is the actual "join," there's no separate join step beyond connecting
- **Signaling only** (the SDP offer/answer and ICE candidates needed to establish the connection) goes through Firebase Realtime Database as a thin, disposable relay - `src/lib/webrtc.ts` writes it under `signals/{gameId}` and deletes it a few seconds after the data channel opens
- **Game state never touches Firebase.** Once connected, marks and turn order flow directly between the two browsers over the `RTCDataChannel` (`src/hooks/useBingoGame.ts`)
- Both players' boards are derived deterministically from the public game ID with a seeded shuffle (`seedrandom`) - `${gameId}-host` and `${gameId}-guest` - so neither board is ever transmitted; each peer computes both boards locally
- Marking a number is applied locally immediately and broadcast over the data channel; the peer applies the identical operation on receipt, so both sides converge on the same state without either one being authoritative
- Score is calculated independently on each peer from completed lines (`calculateBingoLines`) against the shared marked-numbers list

## Getting started

```bash
yarn install
cp .env.example .env.local # fill in your Firebase config
yarn dev
```

Requires a Firebase Realtime Database project for signaling only - the config is read from the `VITE_FIREBASE_*` environment variables (see `.env.example`). No TURN server is configured, so peers behind symmetric NATs/restrictive firewalls may fail to connect directly (a known tradeoff of STUN-only WebRTC).

## Deploy

A static SPA served as an assets-only Cloudflare Worker (`bingo`) on https://bingo.nandanvarma.com.
The `VITE_FIREBASE_*` variables are public build-time values and must be present when building.

```bash
yarn build
yarn deploy
```

## Built with

- [Vite](https://vite.dev) + [React Router](https://reactrouter.com) - SPA routing
- WebRTC (`RTCPeerConnection` + `RTCDataChannel`) - peer-to-peer game state, no backend
- [Firebase Realtime Database](https://firebase.google.com/docs/database) - signaling relay only (offer/answer/ICE), deleted after connecting
- [Cloudflare Workers](https://workers.cloudflare.com) - static hosting
- `seedrandom` - deterministic per-player board generation from the game ID
- TypeScript
