import React, { useState } from "react"
import { GameBoard, GameResult, XorO } from "./logic/types"
import Board from "./components/Board"
import calculateResult from "./logic/calculateResult"

const resultText: Partial<Record<GameResult, string>> = {
  X_WIN: "X wins!",
  O_WIN: "O wins!",
  DRAW: "It's a draw",
}

function createEmptyBoard(size: number): GameBoard {
  return Array.from({ length: size }, () => Array.from({ length: size }))
}

export const Main = () => {
  const boardSize = 3
  const winLength = 3

  const [board, setBoard] = useState<GameBoard>(() =>
    createEmptyBoard(boardSize),
  )
  const [currentPlayer, setCurrentPlayer] = useState<XorO>("X")
  const [result, setResult] = useState<GameResult>("ONGOING")

  const onClickSquare = (y: number, x: number) => {
    if (board[y][x] !== undefined || result !== "ONGOING") return

    const newBoard = board.map((row) => [...row])
    newBoard[y][x] = currentPlayer
    setBoard(newBoard)

    setCurrentPlayer(currentPlayer === "X" ? "O" : "X")
    setResult(calculateResult(newBoard, winLength))
  }

  const startNewGame = () => {
    setBoard(createEmptyBoard(boardSize))
    setCurrentPlayer("X")
    setResult("ONGOING")
  }

  return (
    <div className="flex flex-col mt-10 items-center gap-10">
      <div className="font-bold text-2xl">Tic Tac Toe</div>

      <Board
        board={board}
        currentPlayer={currentPlayer}
        disabled={result !== "ONGOING"}
        onClickSquare={onClickSquare}
      />

      {result !== "ONGOING" ? (
        <>
          <div className="text-xl">{resultText[result]}</div>
          <button
            className="bg-white hover:bg-gray-100 text-gray-800 font-semibold py-2 px-4 border border-gray-400 rounded shadow"
            onClick={startNewGame}
          >
            New game
          </button>
        </>
      ) : null}
    </div>
  )
}
