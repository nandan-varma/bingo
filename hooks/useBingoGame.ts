import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import { database, ref, onValue, set, push } from '../lib/firebase';
import { BingoGame, generateBingoBoard } from '../utils/bingoBoard';
import { calculateBingoLines } from '../utils/gameLogic';

interface UseBingoGameProps {
  gameId: string;
  isHost: boolean;
  playerName: string;
}

interface UseBingoGameResult {
  game: BingoGame | null;
  isLoading: boolean;
  error: string | null;
  markNumber: (number: number) => void;
  joinGame: () => void;
  isMyTurn: boolean;
  myBoard: number[] | undefined;
  markedNumbers: number[];
  opponentBoard: number[] | undefined;
  myScore: number;
  opponentScore: number;
}

export const useBingoGame = ({ gameId, isHost, playerName }: UseBingoGameProps): UseBingoGameResult => {
  const [game, setGame] = useState<BingoGame | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  // Calculate my role and opponent role
  const myRole = isHost ? 'host' : 'guest';
  const opponentRole = isHost ? 'guest' : 'host';

  // Get my board and shared marked numbers
  const myBoard = game?.[myRole]?.board;
  const markedNumbers = game?.markedNumbers || [];

  // Get opponent's board (using same marked numbers)
  const opponentBoard = game?.[opponentRole]?.board;

  // Check if it's my turn
  const isMyTurn = game?.currentTurn === myRole && game?.gameStarted && !game?.gameOver;

  // Calculate scores
  const myScore = myBoard && markedNumbers ? calculateBingoLines(myBoard, markedNumbers) : 0;
  const opponentScore = opponentBoard && markedNumbers ? calculateBingoLines(opponentBoard, markedNumbers) : 0;

  // Subscribe to game updates
  useEffect(() => {
    if (!gameId) return;

    setIsLoading(true);
    const gameRef = ref(database, `games/${gameId}`);
    
    const unsubscribe = onValue(gameRef, (snapshot) => {
      const data = snapshot.val();
      setIsLoading(false);
      
      if (!data) {
        setError('Game not found');
        return;
      }
      
      setGame(data);
      
      // Check for winner
      if (data.gameStarted && !data.gameOver && data.guest) {
        const hostScore = calculateBingoLines(data.host.board, data.markedNumbers || []);
        const guestScore = data.guest ? calculateBingoLines(data.guest.board, data.markedNumbers || []) : 0;
        
        if (hostScore >= 5 || guestScore >= 5) {
          let winner: 'host' | 'guest' | 'draw' = 'draw';
          
          if (hostScore > guestScore) {
            winner = 'host';
          } else if (guestScore > hostScore) {
            winner = 'guest';
          }
          
          // Update game with winner
          set(ref(database, `games/${gameId}`), {
            ...data,
            gameOver: true,
            winner
          });
        }
      }
    }, (error) => {
      setError(error.message);
      setIsLoading(false);
    });
    
    return () => unsubscribe();
  }, [gameId]);

  // Mark a number on the board
  const markNumber = (number: number) => {
    if (!game || !isMyTurn || !myBoard || game.gameOver) return;
    
    // Check if the number is on my board
    if (!myBoard.includes(number)) return;
    
    // Check if the number is already marked
    if (markedNumbers.includes(number)) return;
    
    // Update marked numbers
    const updatedMarkedNumbers = [...markedNumbers, number];
    
    // Update game state
    const updatedGame = {
      ...game,
      markedNumbers: updatedMarkedNumbers,
      currentTurn: opponentRole,
      lastMarkedNumber: number
    };
    
    // Update in Firebase
    set(ref(database, `games/${gameId}`), updatedGame);
  };

  // Join a game as guest
  const joinGameHandler = useCallback(() => {
    if (!game || isHost || game.guest) return;
    
    const guestBoard = generateBingoBoard(`${gameId}-guest`);
    
    const updatedGame = {
      ...game,
      guest: {
        board: guestBoard,
        name: playerName
      },
      gameStarted: true
    };
    
    // Update in Firebase
    set(ref(database, `games/${gameId}`), updatedGame);
  }, [game, gameId, isHost, playerName]);

  return {
    game,
    isLoading,
    error,
    markNumber,
    joinGame: joinGameHandler,
    isMyTurn,
    myBoard,
    markedNumbers,
    opponentBoard,
    myScore,
    opponentScore
  };
};
