import React, { useState } from "react"
import ChooseNameForm from "./components/ChooseNameForm"
import PlayableGame from "./components/PlayableGame"
import { SERVER_URL } from "./config"

export default function Main() {
  const [playerId, setPlayerId] = useState(() => {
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
  }

  return (
    <div className="flex flex-col mt-10 items-center gap-10">
      <div className="font-bold text-2xl">Tic Tac Toe</div>

      {playerId === null ? (
        <ChooseNameForm onSubmit={onSubmitName} />
      ) : (
        <PlayableGame playerId={playerId} />
      )}
    </div>
  )
}
