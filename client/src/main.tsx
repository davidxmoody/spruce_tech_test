import React, { useState } from "react"
import { GameBoard, GameResult, XorO } from "./logic/types"
import Board from "./components/Board"
import calculateResult from "./logic/calculateResult"
import ConfigModal from "./components/ConfigModal"

const resultText: Partial<Record<GameResult, string>> = {
  X_WIN: "X wins!",
  O_WIN: "O wins!",
  DRAW: "It's a draw",
}

function createEmptyBoard(size: number): GameBoard {
  return Array.from({ length: size }, () => Array.from({ length: size }))
}

function determineCurrentPlayer(board: GameBoard): XorO {
  const numMoves = board.flat().filter((x) => x).length
  return numMoves % 2 == 0 ? "X" : "O"
}

export const Main = () => {
  const [boardSize, setBoardSize] = useState(3)
  const [winLength, setWinLength] = useState(3)

  const [modalOpen, setModalOpen] = useState(false)

  const [board, setBoard] = useState<GameBoard>(() =>
    createEmptyBoard(boardSize),
  )

  const currentPlayer = determineCurrentPlayer(board)
  const result = calculateResult(board, winLength)

  const onClickSquare = (y: number, x: number) => {
    if (board[y][x] !== undefined || result !== "ONGOING") return

    const newBoard = board.map((row) => [...row])
    newBoard[y][x] = currentPlayer
    setBoard(newBoard)
  }

  const startNewGame = () => {
    setBoard(createEmptyBoard(boardSize))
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
            onClick={startNewGame}
            className="px-4 py-2 rounded-md border border-gray-400
             text-gray-800 hover:bg-gray-100"
          >
            New game
          </button>
        </>
      ) : null}

      <button
        className="px-4 py-2 rounded-md border border-gray-400
             text-gray-800 hover:bg-gray-100"
        onClick={() => setModalOpen(true)}
      >
        Change board size
      </button>

      {modalOpen ? (
        <ConfigModal
          initialBoardSize={boardSize}
          initialWinLength={winLength}
          onCancel={() => setModalOpen(false)}
          onConfirm={(values) => {
            setBoardSize(values.boardSize)
            setWinLength(values.winLength)
            setBoard(createEmptyBoard(values.boardSize))
            setModalOpen(false)
          }}
        />
      ) : null}
    </div>
  )
}
