# Bingo

Play Bingo with a friend over a direct peer-to-peer connection - no backend server holds the game state. Create a game, share the link, and play a turn-based round of Bingo entirely over WebRTC.

## How it works

- The host generates a short game ID client-side (`pages/index.tsx`) and navigates to `/host/[id]`; the guest opens the shared `/join/[id]` link
- The host creates an `RTCPeerConnection` and a data channel, and the guest connects to it - this is the actual "join," there's no separate join step beyond connecting
- **Signaling only** (the SDP offer/answer and ICE candidates needed to establish the connection) goes through Firebase Realtime Database as a thin, disposable relay - `lib/webrtc.ts` writes it under `signals/{gameId}` and deletes it a few seconds after the data channel opens
- **Game state never touches Firebase.** Once connected, marks and turn order flow directly between the two browsers over the `RTCDataChannel` (`hooks/useBingoGame.ts`)
- Both players' boards are derived deterministically from the public game ID with a seeded shuffle (`seedrandom`) - `${gameId}-host` and `${gameId}-guest` - so neither board is ever transmitted; each peer computes both boards locally
- Marking a number is applied locally immediately and broadcast over the data channel; the peer applies the identical operation on receipt, so both sides converge on the same state without either one being authoritative
- Score is calculated independently on each peer from completed lines (`calculateBingoLines`) against the shared marked-numbers list

## Getting started

```bash
npm install
npm run dev
```

Requires a Firebase Realtime Database project for signaling only - set the config in `lib/firebase.ts`. No TURN server is configured, so peers behind symmetric NATs/restrictive firewalls may fail to connect directly (a known tradeoff of STUN-only WebRTC).

## Built with

- [Next.js](https://nextjs.org) (Pages Router)
- WebRTC (`RTCPeerConnection` + `RTCDataChannel`) - peer-to-peer game state, no backend
- [Firebase Realtime Database](https://firebase.google.com/docs/database) - signaling relay only (offer/answer/ICE), deleted after connecting
- `seedrandom` - deterministic per-player board generation from the game ID
- TypeScript
