import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { generateBingoBoard, BingoGame } from '../utils/bingoBoard';
import { calculateBingoLines } from '../utils/gameLogic';
import {
  claimSeat,
  createPeerConnection,
  sendOffer,
  sendAnswer,
  sendIceCandidate,
  onOffer,
  onAnswer,
  onIceCandidates,
  cleanupSignaling,
  isPermissionDenied,
  armSeatDisconnect,
  cancelSeatDisconnect,
  releaseSeat,
} from '../lib/webrtc';

export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'failed';

interface UseBingoGameProps {
  gameId: string;
  isHost: boolean;
  playerName: string;
}

interface UseBingoGameResult {
  game: BingoGame;
  status: ConnectionStatus;
  error: string | null;
  markNumber: (number: number) => void;
  isMyTurn: boolean;
  myBoard: number[];
  markedNumbers: number[];
  opponentBoard: number[];
  myScore: number;
  opponentScore: number;
}

type PeerMessage = { type: 'hello'; name: string } | { type: 'mark'; number: number };

const initialState: BingoGame = {
  host: { name: '' },
  markedNumbers: [],
  currentTurn: 'host',
  gameStarted: false,
  gameOver: false,
};

export const useBingoGame = ({
  gameId,
  isHost,
  playerName,
}: UseBingoGameProps): UseBingoGameResult => {
  const [status, setStatus] = useState<ConnectionStatus>('connecting');
  const [game, setGame] = useState<BingoGame>(initialState);
  const [error, setError] = useState<string | null>(null);

  const channelRef = useRef<RTCDataChannel | null>(null);
  const helloSent = useRef(false);

  const myRole: 'host' | 'guest' = isHost ? 'host' : 'guest';
  const opponentRole: 'host' | 'guest' = isHost ? 'guest' : 'host';

  const myBoard = useMemo(() => generateBingoBoard(`${gameId}-${myRole}`), [gameId, myRole]);
  const opponentBoard = useMemo(
    () => generateBingoBoard(`${gameId}-${opponentRole}`),
    [gameId, opponentRole],
  );

  const markedNumbers = game.markedNumbers;
  const isMyTurn = game.currentTurn === myRole && game.gameStarted && !game.gameOver;
  const myScore = calculateBingoLines(myBoard, markedNumbers);
  const opponentScore = calculateBingoLines(opponentBoard, markedNumbers);

  const sendMessage = useCallback((msg: PeerMessage) => {
    const channel = channelRef.current;
    if (channel && channel.readyState === 'open') {
      channel.send(JSON.stringify(msg));
    }
  }, []);

  // Applied identically on the sender (immediately) and the peer (on
  // receipt), so both sides derive the same state from the same sequence
  // of marks without either one being a server of record.
  const applyMark = useCallback(
    (number: number) => {
      setGame((prev) => {
        if (prev.markedNumbers.includes(number) || prev.gameOver) return prev;
        const nextMarked = [...prev.markedNumbers, number];
        const hostScore = calculateBingoLines(isHost ? myBoard : opponentBoard, nextMarked);
        const guestScore = calculateBingoLines(isHost ? opponentBoard : myBoard, nextMarked);

        let gameOver: boolean = prev.gameOver;
        let winner: BingoGame['winner'] = prev.winner;
        if (hostScore >= 5 || guestScore >= 5) {
          gameOver = true;
          winner = hostScore === guestScore ? 'draw' : hostScore > guestScore ? 'host' : 'guest';
        }

        return {
          ...prev,
          markedNumbers: nextMarked,
          currentTurn: prev.currentTurn === 'host' ? 'guest' : 'host',
          lastMarkedNumber: number,
          gameOver,
          winner,
        };
      });
    },
    [isHost, myBoard, opponentBoard],
  );

  const handlePeerMessage = useCallback(
    (raw: string) => {
      const msg: PeerMessage = JSON.parse(raw);
      if (msg.type === 'hello') {
        setGame((prev) => ({
          ...prev,
          [opponentRole]: { name: msg.name },
          gameStarted: true,
        }));
      } else if (msg.type === 'mark') {
        applyMark(msg.number);
      }
    },
    [applyMark, opponentRole],
  );

  const markNumber = useCallback(
    (number: number) => {
      if (!isMyTurn) return;
      if (!myBoard.includes(number)) return;
      if (markedNumbers.includes(number)) return;
      applyMark(number);
      sendMessage({ type: 'mark', number });
    },
    [isMyTurn, myBoard, markedNumbers, applyMark, sendMessage],
  );

  useEffect(() => {
    if (!gameId) return;

    let cancelled = false;
    let seatClaimed = false;
    let channelOpened = false;
    let unsubOffer: (() => void) | undefined;
    let unsubAnswer: (() => void) | undefined;
    let unsubCandidates: (() => void) | undefined;
    let cleanupTimer: ReturnType<typeof setTimeout> | undefined;
    const appliedCandidates = new Set<string>();
    let pc: RTCPeerConnection | undefined;

    const connect = () => {
      const peer = createPeerConnection();
      pc = peer;

      peer.onicecandidate = (event) => {
        if (event.candidate) {
          sendIceCandidate(gameId, myRole, event.candidate.toJSON()).catch((err) => {
            if (!isPermissionDenied(err)) {
              console.error('Failed to send ICE candidate:', err);
            }
          });
        }
      };

      peer.onconnectionstatechange = () => {
        if (cancelled) return;
        if (peer.connectionState === 'connected') setStatus('connected');
        else if (peer.connectionState === 'failed') setStatus('failed');
        else if (peer.connectionState === 'disconnected') setStatus('disconnected');
      };

      const setupChannel = (channel: RTCDataChannel) => {
        channelRef.current = channel;
        channel.onopen = () => {
          if (cancelled) return;
          channelOpened = true;
          cancelSeatDisconnect(gameId, myRole).catch((err) => {
            if (!isPermissionDenied(err)) {
              console.error('Failed to cancel seat disconnect:', err);
            }
          });
          if (!helloSent.current) {
            helloSent.current = true;
            channel.send(JSON.stringify({ type: 'hello', name: playerName }));
            setGame((prev) => ({ ...prev, [myRole]: { name: playerName } }));
          }
          // Best-effort: signaling data has done its job once the data
          // channel is open. Deleting it isn't required for correctness,
          // just housekeeping on the Firebase project.
          cleanupTimer = setTimeout(() => {
            cleanupSignaling(gameId).catch((err) => {
              if (!isPermissionDenied(err)) {
                console.error('Failed to clean up signaling:', err);
              }
            });
          }, 3000);
        };
        channel.onmessage = (event) => handlePeerMessage(event.data);
      };

      if (isHost) {
        const channel = peer.createDataChannel('bingo');
        setupChannel(channel);

        peer.createOffer()
          .then((offer) => peer.setLocalDescription(offer).then(() => offer))
          .then((offer) => sendOffer(gameId, { type: offer.type, sdp: offer.sdp }))
          .catch(() => setError('Failed to create the game connection. Please try again.'));

        unsubAnswer = onAnswer(gameId, (answer) => {
          if (peer.currentRemoteDescription) return;
          peer.setRemoteDescription(new RTCSessionDescription(answer)).catch(() =>
            setError('Failed to connect to the other player.'),
          );
        });

        unsubCandidates = onIceCandidates(gameId, 'guest', (key, candidate) => {
          if (appliedCandidates.has(key)) return;
          appliedCandidates.add(key);
          peer.addIceCandidate(new RTCIceCandidate(candidate)).catch(() => {});
        });
      } else {
        peer.ondatachannel = (event) => setupChannel(event.channel);

        unsubOffer = onOffer(gameId, (offer) => {
          if (peer.currentRemoteDescription) return;
          peer.setRemoteDescription(new RTCSessionDescription(offer))
            .then(() => peer.createAnswer())
            .then((answer) => peer.setLocalDescription(answer).then(() => answer))
            .then((answer) => sendAnswer(gameId, { type: answer.type, sdp: answer.sdp }))
            .catch(() => setError('Failed to join the game. The link may be invalid.'));
        });

        unsubCandidates = onIceCandidates(gameId, 'host', (key, candidate) => {
          if (appliedCandidates.has(key)) return;
          appliedCandidates.add(key);
          peer.addIceCandidate(new RTCIceCandidate(candidate)).catch(() => {});
        });
      }
    };

    // Seat first: database rules only accept signaling writes from the seated uid.
    const releaseClaimedSeat = () => {
      cancelSeatDisconnect(gameId, myRole).catch((err) => {
        if (!isPermissionDenied(err)) {
          console.error('Failed to cancel seat disconnect:', err);
        }
      });
      releaseSeat(gameId, myRole).catch((err) => {
        if (!isPermissionDenied(err)) {
          console.error('Failed to release seat:', err);
        }
      });
    };

    claimSeat(gameId, myRole)
      .then(async () => {
        seatClaimed = true;
        if (cancelled) {
          releaseClaimedSeat();
          return;
        }
        await armSeatDisconnect(gameId, myRole).catch((err: unknown) => {
          if (!isPermissionDenied(err)) {
            console.error('Failed to arm seat disconnect:', err);
          }
        });
        if (cancelled) {
          releaseClaimedSeat();
          return;
        }
        connect();
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(
            isPermissionDenied(err)
              ? 'Could not join this game. It may already have two players.'
              : 'Could not join this game. Please check your connection and try again.',
          );
        }
      });

    return () => {
      cancelled = true;
      unsubOffer?.();
      unsubAnswer?.();
      unsubCandidates?.();
      if (cleanupTimer) clearTimeout(cleanupTimer);
      pc?.close();
      if (seatClaimed && !channelOpened) {
        releaseClaimedSeat();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameId, isHost, myRole, playerName]);

  return {
    game,
    status,
    error,
    markNumber,
    isMyTurn,
    myBoard,
    markedNumbers,
    opponentBoard,
    myScore,
    opponentScore,
  };
};
