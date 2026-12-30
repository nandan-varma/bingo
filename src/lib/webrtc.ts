import { database, ensureSignedIn, ref, onValue, set, push, remove } from './firebase';

// Firebase is used ONLY as a thin, disposable signaling relay here - it
// carries the SDP offer/answer and ICE candidates needed to establish the
// WebRTC peer connection, and is deleted once the connection is live. All
// game state (marks, turns, scores) flows over the resulting
// RTCDataChannel directly between the two browsers, never through Firebase.

const ICE_SERVERS: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

export function createPeerConnection(): RTCPeerConnection {
  return new RTCPeerConnection(ICE_SERVERS);
}

function signalPath(gameId: string, path: string) {
  return `signals/${gameId}/${path}`;
}

// Signs in anonymously and records this browser's uid in the game's seat.
// Database rules only let the seated host write the offer and host
// candidates, and the seated guest the answer and guest candidates.
export async function claimSeat(gameId: string, role: 'host' | 'guest') {
  const uid = await ensureSignedIn();
  await set(ref(database, signalPath(gameId, role === 'host' ? 'hostUid' : 'guestUid')), uid);
}

export function sendOffer(gameId: string, offer: RTCSessionDescriptionInit) {
  return set(ref(database, signalPath(gameId, 'offer')), offer);
}

export function sendAnswer(gameId: string, answer: RTCSessionDescriptionInit) {
  return set(ref(database, signalPath(gameId, 'answer')), answer);
}

export function sendIceCandidate(
  gameId: string,
  role: 'host' | 'guest',
  candidate: RTCIceCandidateInit,
) {
  return push(ref(database, signalPath(gameId, `candidates/${role}`)), candidate);
}

export function onOffer(gameId: string, cb: (offer: RTCSessionDescriptionInit) => void) {
  return onValue(ref(database, signalPath(gameId, 'offer')), (snap) => {
    const val = snap.val();
    if (val) cb(val);
  });
}

export function onAnswer(gameId: string, cb: (answer: RTCSessionDescriptionInit) => void) {
  return onValue(ref(database, signalPath(gameId, 'answer')), (snap) => {
    const val = snap.val();
    if (val) cb(val);
  });
}

// Candidates are pushed as a list, so each callback invocation carries the
// full current list - callers dedupe by the per-child key.
export function onIceCandidates(
  gameId: string,
  role: 'host' | 'guest',
  cb: (key: string, candidate: RTCIceCandidateInit) => void,
) {
  return onValue(ref(database, signalPath(gameId, `candidates/${role}`)), (snap) => {
    snap.forEach((child) => {
      cb(child.key as string, child.val());
      return false;
    });
  });
}

export function cleanupSignaling(gameId: string) {
  return remove(ref(database, `signals/${gameId}`));
}
