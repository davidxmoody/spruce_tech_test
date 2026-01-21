import React, { useState } from "react"
import ChooseNameForm from "./components/ChooseNameForm"
import PlayableGame from "./components/PlayableGame"
import Scoreboard from "./components/Scoreboard"
import { SERVER_URL } from "./config"
import { mutate } from "swr"

export default function Main() {
  const [playerId, setPlayerId] = useState<number | null>(() => {
    const stored = localStorage.getItem("playerId")
    return stored === null ? null : parseInt(stored, 10)
  })

  const onSubmitName = async (name: string) => {
    const response = await fetch(`${SERVER_URL}/players`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    }).then((res) => res.json())

    localStorage.playerId = response.id
    setPlayerId(response.id)
    mutate(`${SERVER_URL}/players`)
  }

  return (
    <div className="flex flex-col mt-10 items-center gap-10">
      <div className="font-bold text-2xl">Tic Tac Toe</div>

      <div className="flex w-full max-w-6xl gap-20">
        <div className="flex-1 flex justify-end">
          <div className="w-72">
            <Scoreboard playerId={playerId} />
          </div>
        </div>

        <div className="flex-1 flex justify-start">
          {playerId === null ? (
            <ChooseNameForm onSubmit={onSubmitName} />
          ) : (
            <PlayableGame playerId={playerId} />
          )}
        </div>
      </div>
    </div>
  )
}
