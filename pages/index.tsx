import Head from 'next/head'
import { useRouter } from 'next/router'
import { useState } from 'react'
import { database, ref, push, set } from '../lib/firebase';
import { createNewGame } from '../utils/bingoBoard';
import styles from '../styles/Home.module.css';

export default function Home() {
  const router = useRouter();
  const [playerName, setPlayerName] = useState<string>('');
  const [joinGameId, setJoinGameId] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Create a new game as host
  const createGame = async () => {
    if (!playerName.trim()) {
      setPlayerName('Player 1');
      return;
    }

    setIsLoading(true);
    try {
      // Generate a new game ID
      const newGameRef = push(ref(database, 'games'));
      const gameId = newGameRef.key;
      
      if (!gameId) {
        throw new Error('Failed to create game ID');
      }
      
      // Create a new game with the host
      const newGame = createNewGame(playerName, gameId);
      
      // Save game to Firebase
      await set(newGameRef, newGame);
      
      // Navigate to the host game page
      router.push(`/host/${gameId}`);
    } catch (err) {
      setError('Failed to create game. Please try again.');
      setIsLoading(false);
    }
  };

  // Join an existing game
  const joinGame = () => {
    if (!playerName.trim()) {
      setError('Please enter your name');
      return;
    }

    if (!joinGameId.trim()) {
      setError('Please enter a game ID');
      return;
    }

    router.push(`/join/${joinGameId}?name=${encodeURIComponent(playerName)}`);
  };

  return (
    <>
      <Head>
        <title>Bingo Game</title>
        <meta name="description" content="Play Bingo with friends" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main className='main'>
        <div className={styles.container}>
          <h1 className={styles.title}>Bingo Game</h1>
          
          {error && <p className={styles.error}>{error}</p>}
          
          <div className={styles.inputGroup}>
            <label htmlFor="playerName">Your Name</label>
            <input
              id="playerName"
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="Enter your name"
              className={styles.input}
              disabled={isLoading}
            />
          </div>
          
          <div className={styles.buttonsContainer}>
            <button 
              onClick={createGame} 
              className={`${styles.button} ${styles.hostButton}`}
              disabled={isLoading}
            >
              {isLoading ? 'Creating Game...' : 'Host a Game'}
            </button>
          </div>
          
          <div className={styles.divider}>OR</div>
          
          <div className={styles.joinContainer}>
            <div className={styles.inputGroup}>
              <label htmlFor="gameId">Game ID</label>
              <input
                id="gameId"
                type="text"
                value={joinGameId}
                onChange={(e) => setJoinGameId(e.target.value)}
                placeholder="Enter game ID"
                className={styles.input}
              />
            </div>
            <button 
              onClick={joinGame} 
              className={`${styles.button} ${styles.joinButton}`}
            >
              Join Game
            </button>
          </div>
        </div>
      </main>
    </>
  )
}
