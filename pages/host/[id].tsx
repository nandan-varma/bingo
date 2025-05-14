import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import BingoBoard from '../../components/BingoBoard';
import GameStatus from '../../components/GameStatus';
import { useBingoGame } from '../../hooks/useBingoGame';
import styles from '../../styles/Game.module.css';

export default function HostGame() {
  const router = useRouter();
  const { id } = router.query;
  const gameId = typeof id === 'string' ? id : '';
  
  const [copied, setCopied] = useState(false);

  const {
    game,
    isLoading,
    error,
    markNumber,
    isMyTurn,
    myBoard,
    markedNumbers,
    opponentBoard,
    myScore,
    opponentScore
  } = useBingoGame({
    gameId,
    isHost: true,
    playerName: 'Host'
  });

  // Copy game ID functionality
  const copyGameId = () => {
    navigator.clipboard.writeText(window.location.hostname + '/join/' + gameId);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  if (isLoading || !gameId) {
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

  if (!game) {
    return (
      <main className="main">
        <div className={styles.error}>
          <h2>Game Not Found</h2>
          <p>The game you are looking for does not exist.</p>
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
        <title>Host Bingo Game</title>
        <meta name="description" content="Host a Bingo Game" />
      </Head>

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

          {game && (
            <GameStatus 
              game={game} 
              isHost={true} 
              myScore={myScore} 
              opponentScore={opponentScore}
            />
          )}

          <div className={styles.boardsContainer}>
            <div className={styles.boardWrapper}>
              <h2>Your Board</h2>
              {myBoard ? (
                <BingoBoard 
                  board={myBoard}
                  markedNumbers={markedNumbers}
                  onNumberClick={markNumber}
                  isMyTurn={isMyTurn}
                  isGameOver={game?.gameOver || false}
                />
              ) : (
                <div className={styles.loading}>Loading board...</div>
              )}
            </div>
          </div>
          
          {/* <div className={styles.gameSection}>
            {game.gameStarted && markedNumbers.length > 0 && (
              <div className={styles.lastMarkedContainer}>
                <h3>Marked Numbers</h3>
                <div className={styles.markedNumbersList}>
                  {markedNumbers.map((num, index) => (
                    <span key={index} className={styles.markedNumber}>{num}</span>
                  ))}
                </div>
              </div>
            )}
          </div> */}

          {/* <div className={styles.actionsContainer}>
            <button 
              className={styles.button} 
              onClick={() => router.push('/')}
            >
              Exit Game
            </button>
          </div> */}
        </div>
      </main>
    </>
  );
}