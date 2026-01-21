import React from "react"
import useSWR from "swr"
import { SERVER_URL } from "../config"

interface Props {
  playerId: number | null
}

interface Player {
  id: number
  name: string
  wins: number
  losses: number
  draws: number
  ongoing: number
}

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export default function Scoreboard(props: Props) {
  const { data: players } = useSWR<Player[]>(`${SERVER_URL}/players`, fetcher, {
    refreshInterval: 10000,
  })

  if (!players) {
    return <div className="text-sm text-gray-500">Loading scoreboard…</div>
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full border border-gray-300 rounded-lg overflow-hidden">
        <thead className="bg-gray-100">
          <tr>
            <th className="text-left px-4 py-2 border-b">Player</th>
            <th className="text-center px-2 py-2 border-b text-xs">W</th>
            <th className="text-center px-2 py-2 border-b text-xs">L</th>
            <th className="text-center px-2 py-2 border-b text-xs">D</th>
          </tr>
        </thead>
        <tbody>
          {players.map((player) => {
            const isYou = props.playerId === player.id

            return (
              <tr
                key={player.id}
                className={isYou ? "bg-gray-50 font-medium" : ""}
              >
                <td className="px-4 py-2 border-b whitespace-nowrap">
                  {player.name}
                  {isYou && " (you)"}
                </td>
                <td className="px-2 py-2 border-b text-center text-sm tabular-nums">
                  {player.wins}
                </td>
                <td className="px-2 py-2 border-b text-center text-sm tabular-nums">
                  {player.losses}
                </td>
                <td className="px-2 py-2 border-b text-center text-sm tabular-nums">
                  {player.draws}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
