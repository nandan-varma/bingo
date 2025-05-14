import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import BingoBoard from '../../components/BingoBoard';
import GameStatus from '../../components/GameStatus';
import { useBingoGame } from '../../hooks/useBingoGame';
import { database, ref, set } from '../../lib/firebase';
import { joinGame } from '../../utils/bingoBoard';
import styles from '../../styles/Game.module.css';

export default function JoinGame() {
  const router = useRouter();
  const { id, name } = router.query;
  const gameId = typeof id === 'string' ? id : '';
  const playerName = typeof name === 'string' ? name : 'Player 2';
  
  const [hasJoined, setHasJoined] = useState(false);

  const {
    game,
    isLoading,
    error,
    markNumber,
    joinGame: joinGameAction,
    isMyTurn,
    myBoard,
    markedNumbers,
    opponentBoard,
    myScore,
    opponentScore
  } = useBingoGame({
    gameId,
    isHost: false,
    playerName
  });

  // Join the game when the component loads
  useEffect(() => {
    if (game && playerName && !hasJoined && !game.guest) {
      joinGameAction();
      setHasJoined(true);
    }
  }, [game, playerName, hasJoined, joinGameAction]);

  // Redirect if no player name
//   useEffect(() => {
//     if (router.isReady && !playerName) {
//       router.push(`/?joinId=${gameId}`);
//     }
//   }, [router, playerName, gameId]);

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

  // If the game has a guest and it's not us, show error
  if (game.guest && game.guest.name !== playerName) {
    return (
      <main className="main">
        <div className={styles.error}>
          <h2>Game Already Full</h2>
          <p>Someone else has already joined this game.</p>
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

          {game && (
            <GameStatus 
              game={game} 
              isHost={false} 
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
                  markedNumbers={markedNumbers || []}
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
            {game.gameStarted && markedNumbers && markedNumbers.length > 0 && (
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