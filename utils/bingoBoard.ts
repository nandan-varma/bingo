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

// Both players' boards are derived deterministically from the public game
// ID (`${gameId}-host` / `${gameId}-guest`), so neither board ever needs to
// be transmitted - each peer computes both boards locally.

// Game state shared over the P2P data channel - names, turn order, and
// marked numbers only. Boards are never part of this shape.
export interface BingoGame {
  host: {
    name: string;
  };
  guest?: {
    name: string;
  };
  markedNumbers: number[];  // Shared marked numbers list
  currentTurn: 'host' | 'guest';
  gameStarted: boolean;
  gameOver: boolean;
  winner?: 'host' | 'guest' | 'draw';
  lastMarkedNumber?: number;
}
