import React, { useState } from "react"

const minSize = 3
const maxSize = 15

interface Props {
  initialBoardSize: number
  initialWinLength: number
  onCancel: () => void
  onConfirm: (values: {
    boardSize: number
    winLength: number
    opponentId: number
  }) => void
}

export default function NewGameModal(props: Props) {
  const [boardSize, setBoardSize] = useState(props.initialBoardSize)
  const [winLength, setWinLength] = useState(props.initialWinLength)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={props.onCancel} />

      <div className="relative bg-white rounded-lg shadow-lg w-96 p-6">
        <h2 className="text-lg font-semibold mb-4">Game Settings</h2>

        <div className="mb-4">
          <label className="block text-sm font-medium mb-1">
            Board size: {boardSize}
          </label>
          <input
            type="range"
            min={minSize}
            max={maxSize}
            value={boardSize}
            onChange={(e) => {
              const newBoardSize = parseInt(e.target.value, 10)
              setBoardSize(newBoardSize)
              setWinLength(Math.min(newBoardSize, winLength))
            }}
            className="w-full accent-gray-800"
          />
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium mb-1">
            Win length: {winLength}
          </label>
          <input
            type="range"
            min={minSize}
            max={maxSize}
            value={winLength}
            onChange={(e) =>
              setWinLength(Math.min(boardSize, parseInt(e.target.value, 10)))
            }
            className="w-full accent-gray-800"
          />
        </div>

        <div className="flex justify-end gap-2">
          <button
            onClick={props.onCancel}
            className="px-4 py-2 rounded-md border border-gray-400
             text-gray-800 hover:bg-gray-100"
          >
            Cancel
          </button>

          <button
            onClick={() => props.onConfirm({ boardSize, winLength, opponentId: 3 })}
            className="px-4 py-2 rounded-md bg-gray-800 text-white
             hover:bg-gray-900"
          >
            Start new game
          </button>
        </div>
      </div>
    </div>
  )
}
