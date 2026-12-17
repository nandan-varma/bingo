export const calculateBingoLines = (board: number[], marked: number[] = []): number => {
  let lines = 0;
  
  if (!board || !marked) return 0;
  
  // Check horizontal lines
  for (let i = 0; i < 5; i++) {
    let lineComplete = true;
    for (let j = 0; j < 5; j++) {
      const index = i * 5 + j;
      if (index >= board.length || !marked.includes(board[index])) {
        lineComplete = false;
        break;
      }
    }
    if (lineComplete) lines++;
  }
  
  // Check vertical lines
  for (let i = 0; i < 5; i++) {
    let lineComplete = true;
    for (let j = 0; j < 5; j++) {
      const index = j * 5 + i;
      if (index >= board.length || !marked.includes(board[index])) {
        lineComplete = false;
        break;
      }
    }
    if (lineComplete) lines++;
  }
  
  // Check diagonal (top-left to bottom-right)
  let diagonalComplete = true;
  for (let i = 0; i < 5; i++) {
    const index = i * 5 + i;
    if (index >= board.length || !marked.includes(board[index])) {
      diagonalComplete = false;
      break;
    }
  }
  if (diagonalComplete) lines++;
  
  // Check diagonal (top-right to bottom-left)
  diagonalComplete = true;
  for (let i = 0; i < 5; i++) {
    const index = i * 5 + (4 - i);
    if (index >= board.length || !marked.includes(board[index])) {
      diagonalComplete = false;
      break;
    }
  }
  if (diagonalComplete) lines++;
  
  return lines;
};
