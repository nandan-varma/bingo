import seedrandom from 'seedrandom';

// Function to generate a randomized 5x5 bingo board with numbers 1-25
export const generateBingoBoard = (seed: string): number[] => {
  const rng = seedrandom(seed);
  
  // Create array with numbers 1-25
  const numbers: number[] = Array.from({ length: 25 }, (_, i) => i + 1);
  
  // Shuffle the array using Fisher-Yates algorithm with the seeded RNG
  for (let i = numbers.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [numbers[i], numbers[j]] = [numbers[j], numbers[i]];
  }
  
  return numbers;
};

// Game interface for type safety
export interface BingoGame {
  id: string;
  host: {
    board: number[];
    name: string;
  };
  guest?: {
    board: number[];
    name: string;
  };
  markedNumbers: number[];  // Shared marked numbers list
  currentTurn: 'host' | 'guest';
  gameStarted: boolean;
  gameOver: boolean;
  winner?: 'host' | 'guest' | 'draw';
  lastMarkedNumber?: number;
}

// Create a new game
export const createNewGame = (hostName: string, gameId: string): BingoGame => {
  const hostBoard = generateBingoBoard(`${gameId}-host`);
  
  return {
    id: gameId,
    host: {
      board: hostBoard,
      name: hostName
    },
    markedNumbers: [],  // Initialize shared marked numbers list
    currentTurn: 'host',
    gameStarted: false,
    gameOver: false
  };
};

// Join an existing game
export const joinGame = (game: BingoGame, guestName: string): BingoGame => {
  const guestBoard = generateBingoBoard(`${game.id}-guest`);
  
  return {
    ...game,
    guest: {
      board: guestBoard,
      name: guestName
    },
    gameStarted: true
  };
};
