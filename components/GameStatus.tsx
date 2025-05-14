import React from 'react';
import styles from '../styles/GameStatus.module.css';
import { BingoGame } from '../utils/bingoBoard';

interface GameStatusProps {
  game: BingoGame;
  isHost: boolean;
  myScore: number;
  opponentScore: number;
}

const GameStatus: React.FC<GameStatusProps> = ({ 
  game, 
  isHost,
  myScore,
  opponentScore
}) => {
  const myRole = isHost ? 'host' : 'guest';
  const opponentRole = isHost ? 'guest' : 'host';
  
  const myName = game[myRole]?.name || 'You';
  const opponentName = game[opponentRole]?.name || 'Opponent';
  
  const isMyTurn = game.currentTurn === myRole;
  const isGameOver = game.gameOver;
  
  const amIWinner = game.winner === myRole;
  const isDraw = game.winner === 'draw';

  return (
    <div className={styles.statusContainer}>
      <div className={styles.scoreBoard}>
        <div className={styles.playerScore}>
          <div className={`${styles.playerName} ${isMyTurn && !isGameOver ? styles.currentTurn : ''}`}>
            {myName} 
          </div>
          <div className={styles.score}>{myScore}</div>
        </div>
        <div className={styles.versusText}>VS</div>
        <div className={styles.playerScore}>
          <div className={`${styles.playerName} ${!isMyTurn && !isGameOver ? styles.currentTurn : ''}`}>
            {opponentName}
          </div>
          <div className={styles.score}>{opponentScore}</div>
        </div>
      </div>
      
      <div className={styles.gameStatus}>
        {!game.gameStarted ? (
          <div className={styles.waiting}>Waiting for opponent to join...</div>
        ) : isGameOver ? (
          <div className={`${styles.gameOver} ${amIWinner ? styles.winner : isDraw ? styles.draw : styles.loser}`}>
            {amIWinner ? 'You Win!' : isDraw ? "It's a Draw!" : 'You Lose!'}
          </div>
        ) : (
          <div className={isMyTurn ? styles.yourTurn : styles.opponentTurn}>
            {isMyTurn ? 'Your Turn - Select a number on your board' : `${opponentName}'s Turn - Please wait`}
          </div>
        )}
      </div>
      
      <div className={styles.gameInfo}>
        <p>Complete 5 lines to win! Current lines: <strong>{myScore}</strong></p>
      </div>
      
      {game.lastMarkedNumber && (
        <div className={styles.lastMarked}>
          Last marked: <span className={styles.lastNumber}>{game.lastMarkedNumber}</span>
        </div>
      )}
    </div>
  );
};

export default GameStatus;
