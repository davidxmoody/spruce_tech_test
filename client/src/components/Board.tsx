import React from "react"
import { GameBoard, XorO } from "../logic/types"

interface Props {
  board: GameBoard
  currentPlayer: XorO
  disabled: boolean
  onClickSquare: (y: number, x: number) => void
}

export default function Board(props: Props) {
  const hoverHint = props.disabled ? null : (
    <div className="opacity-0 group-hover:opacity-20 transition-opacity duration-200">
      {props.currentPlayer}
    </div>
  )

  return (
    <div className="flex flex-col gap-1 select-none">
      {props.board.map((row, y) => (
        <div key={y} className="flex gap-1">
          {row.map((column, x) => (
            <div
              key={x}
              className="group border-2 border-gray-900 w-10 h-10 cursor-pointer items-center justify-center text-2xl font-bold flex"
              onClick={() => props.onClickSquare(y, x)}
            >
              {column ?? hoverHint}
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}
