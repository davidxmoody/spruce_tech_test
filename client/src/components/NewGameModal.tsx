import React, { useState } from "react"
import useSWR from "swr"
import { SERVER_URL } from "../config"

const minSize = 3
const maxSize = 15

interface Props {
  playerId: number
  onCancel: () => void
  onConfirm: (values: {
    boardSize: number
    winLength: number
    opponentId: number
  }) => void
}

interface Player {
  id: number
  name: string
}

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export default function NewGameModal(props: Props) {
  const [boardSize, setBoardSize] = useState(minSize)
  const [winLength, setWinLength] = useState(minSize)
  const [opponentId, setOpponentId] = useState<number | null>(null)

  const { data: players } = useSWR<Player[]>(`${SERVER_URL}/players`, fetcher)

  const opponentOptions = players?.filter((p) => p.id !== props.playerId) ?? []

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

        <div className="mb-4">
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

        <div className="mb-6">
          <label className="block text-sm font-medium mb-1">Opponent</label>
          <select
            value={opponentId ?? ""}
            onChange={(e) =>
              setOpponentId(
                e.target.value === "" ? null : Number(e.target.value),
              )
            }
            className="w-full rounded-md border border-gray-300 p-2"
          >
            <option value="" disabled>
              Select opponent
            </option>
            {opponentOptions.map((player) => (
              <option key={player.id} value={player.id}>
                {player.name}
              </option>
            ))}
          </select>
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
            disabled={opponentId === null}
            onClick={() =>
              props.onConfirm({
                boardSize,
                winLength,
                opponentId: opponentId!,
              })
            }
            className="px-4 py-2 rounded-md bg-gray-800 text-white
             hover:bg-gray-900 disabled:opacity-50"
          >
            Start new game
          </button>
        </div>
      </div>
    </div>
  )
}
