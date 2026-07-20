import Head from 'next/head'
import { useRouter } from 'next/router'
import { useState } from 'react'
import styles from '../styles/Home.module.css';

// Generates a short, URL-friendly game ID entirely client-side - there's no
// server that needs to allocate or reserve it, since the ID's only job is
// to be the shared seed both peers use for signaling and board generation.
function generateGameId(): string {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

export default function Home() {
  const router = useRouter();
  const [playerName, setPlayerName] = useState<string>('');
  const [joinGameId, setJoinGameId] = useState<string>('');
  const [error, setError] = useState<string>('');

  // Create a new game as host
  const createGame = () => {
    const name = playerName.trim() || 'Player 1';
    const gameId = generateGameId();
    router.push(`/host/${gameId}?name=${encodeURIComponent(name)}`);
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

    router.push(`/join/${joinGameId.trim()}?name=${encodeURIComponent(playerName)}`);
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
            />
          </div>

          <div className={styles.buttonsContainer}>
            <button
              onClick={createGame}
              className={`${styles.button} ${styles.hostButton}`}
            >
              Host a Game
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
