import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import BingoBoard from '../../components/BingoBoard';
import GameStatus from '../../components/GameStatus';
import { useBingoGame } from '../../hooks/useBingoGame';
import styles from '../../styles/Game.module.css';

const CONNECTION_TIMEOUT_MS = 20000;

export default function JoinGame() {
  const router = useRouter();
  const { id, name } = router.query;
  const gameId = typeof id === 'string' ? id : '';
  const playerName = typeof name === 'string' ? name : 'Player 2';

  const [timedOut, setTimedOut] = useState(false);

  const {
    game,
    status,
    error,
    markNumber,
    isMyTurn,
    myBoard,
    markedNumbers,
    myScore,
    opponentScore,
  } = useBingoGame({
    gameId,
    isHost: false,
    playerName,
  });

  // Joining is just connecting: there's no separate "join" step to trigger -
  // the WebRTC handshake in the hook *is* the join. If it hasn't completed
  // in a while, the game may already have a player or the host may be gone.
  useEffect(() => {
    if (game.gameStarted) return;
    const timer = setTimeout(() => setTimedOut(true), CONNECTION_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [game.gameStarted]);

  if (!gameId) {
    return (
      <main className="main">
        <div className={styles.loading}>Loading game...</div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="main">
        <div className={styles.error}>
          <h2>Error</h2>
          <p>{error}</p>
          <button
            className={styles.button}
            onClick={() => router.push('/')}
          >
            Back to Home
          </button>
        </div>
      </main>
    );
  }

  if (timedOut && !game.gameStarted) {
    return (
      <main className="main">
        <div className={styles.error}>
          <h2>Could Not Connect</h2>
          <p>
            This game may already have a player, the host may have closed
            the page, or your network may be blocking the direct connection.
          </p>
          <button
            className={styles.button}
            onClick={() => router.push('/')}
          >
            Back to Home
          </button>
        </div>
      </main>
    );
  }

  return (
    <>
      <Head>
        <title>Join Bingo Game</title>
        <meta name="description" content="Join a Bingo Game" />
      </Head>

      <main className="main">
        <div className={styles.gameContainer}>
          <div className={styles.gameHeader}>
            <h1>Bingo Game (Guest)</h1>
            <div className={styles.gameIdContainer}>
              <span>Game ID: <strong>{gameId}</strong></span>
            </div>
          </div>

          {!game.gameStarted && (
            <div className={styles.waitingForStart}>
              {status === 'connecting' && 'Connecting directly to the host (peer-to-peer, no server in between)...'}
              {status === 'failed' && 'Could not establish a direct connection. This can happen behind restrictive networks - try again or use a different network.'}
              {status === 'disconnected' && 'Connection lost. The host may have closed the page.'}
            </div>
          )}

          <GameStatus
            game={game}
            isHost={false}
            myScore={myScore}
            opponentScore={opponentScore}
          />

          <div className={styles.boardsContainer}>
            <div className={styles.boardWrapper}>
              <h2>Your Board</h2>
              <BingoBoard
                board={myBoard}
                markedNumbers={markedNumbers}
                onNumberClick={markNumber}
                isMyTurn={isMyTurn}
                isGameOver={game.gameOver}
              />
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
