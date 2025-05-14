import React from 'react';
import styles from '../styles/BingoBoard.module.css';

interface BingoBoardProps {
  board: number[];
  markedNumbers: number[];
  onNumberClick: (number: number) => void;
  isMyTurn: boolean;
  isGameOver: boolean;
}

const BingoBoard: React.FC<BingoBoardProps> = ({ 
  board,
  markedNumbers,
  onNumberClick,
  isMyTurn,
  isGameOver
}) => {
  return (
    <div className={styles.bingoBoard}>
      {board.map((number, index) => (
        <div 
          key={index} 
          className={`${styles.bingoCell} ${markedNumbers.includes(number) ? styles.marked : ''} ${isMyTurn && !markedNumbers.includes(number) && !isGameOver ? styles.clickable : ''}`}
          onClick={() => isMyTurn && !markedNumbers.includes(number) && !isGameOver ? onNumberClick(number) : null}
        >
          {number}
        </div>
      ))}
    </div>
  );
};

export default BingoBoard;
