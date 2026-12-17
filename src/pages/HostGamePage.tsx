import { useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router';
import BingoBoard from '@/components/BingoBoard';
import GameStatus from '@/components/GameStatus';
import { useBingoGame } from '@/hooks/useBingoGame';
import { usePageMeta } from '@/lib/use-page-meta';
import styles from '@/styles/Game.module.css';

export function HostGamePage() {
  usePageMeta('Host Bingo Game', 'Host a Bingo Game');
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const gameId = id ?? '';
  const playerName = searchParams.get('name') ?? 'Host';

  const [copied, setCopied] = useState(false);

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
    isHost: true,
    playerName,
  });

  // Copy game ID functionality
  const copyGameId = () => {
    navigator.clipboard.writeText(`${window.location.origin}/join/${gameId}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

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
            onClick={() => navigate('/')}
          >
            Back to Home
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="main">
      <div className={styles.gameContainer}>
        <div className={styles.gameHeader}>
          <h1>Bingo Game (Host)</h1>
          <div className={styles.gameIdContainer}>
            <span>Join URL: <strong>/join/{gameId}</strong></span>
            <button
              className={styles.copyButton}
              onClick={copyGameId}
            >
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
        </div>

        {!game.gameStarted && (
          <div className={styles.waitingForStart}>
            {status === 'connecting' && 'Waiting for the other player to connect (peer-to-peer, no server in between)...'}
            {status === 'failed' && 'Could not establish a direct connection. This can happen behind restrictive networks - try again or use a different network.'}
            {status === 'disconnected' && 'Connection lost. The other player may have closed the page.'}
          </div>
        )}

        <GameStatus
          game={game}
          isHost={true}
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
  );
}
