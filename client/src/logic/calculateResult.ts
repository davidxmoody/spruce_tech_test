import { GameBoard, GameResult } from "./types"

// This assumes no invalid states are passed in (e.g. no cases where both X and O
// have won or where the board is the wrong size for the given winLength).

export default function calculateResult(
  board: GameBoard,
  winLength: number,
): GameResult {
  for (const line of getLines(board, winLength)) {
    if (line.every((cell) => cell == "X")) {
      return "X_WIN"
    }

    if (line.every((cell) => cell == "O")) {
      return "O_WIN"
    }
  }

  if (board.flat().every((cell) => cell !== undefined)) {
    return "DRAW"
  }

  return "ONGOING"
}

function* getLines(board: GameBoard, lineLength: number) {
  // Rows
  for (let y = 0; y < board.length; y++) {
    for (let x = 0; x < board.length - lineLength + 1; x++) {
      yield board[y].slice(x, x + lineLength)
    }
  }

  // Columns
  for (let y = 0; y < board.length - lineLength + 1; y++) {
    for (let x = 0; x < board.length; x++) {
      yield board.slice(y, y + lineLength).map((row) => row[x])
    }
  }

  // Top left to bottom right diagonals
  for (let y = 0; y < board.length - lineLength + 1; y++) {
    for (let x = 0; x < board.length - lineLength + 1; x++) {
      yield board.slice(y, y + lineLength).map((row, i) => row[x + i])
    }
  }

  // Top right to bottom left diagonals
  for (let y = 0; y < board.length - lineLength + 1; y++) {
    for (let x = lineLength - 1; x < board.length; x++) {
      yield board.slice(y, y + lineLength).map((row, i) => row[x - i])
    }
  }
}
