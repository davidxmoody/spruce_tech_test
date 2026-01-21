import React, { useState } from "react"
import { GameBoard, GameResult, XorO } from "../logic/types"
import Board from "./Board"
import NewGameModal from "./NewGameModal"
import { SERVER_URL } from "../config"
import useSWR, { mutate } from "swr"

interface Props {
  playerId: number
}

interface Game {
  id: number
  boardSize: number
  winLength: number
  result: GameResult
  winnerId: number | null
  players: Array<{ id: number; name: string }>
  board: GameBoard
}

const fetcher = (url: string) => fetch(url).then((res) => res.json())

function numMoves(game: Game): number {
  return game.board.flat().filter((x) => x).length
}

function isNextMoveOurs(game: Game, playerId: number) {
  return (
    game.result === "ONGOING" &&
    game.players[numMoves(game) % game.players.length]?.id === playerId
  )
}

function getResultText(game: Game, playerId: number) {
  if (game.result === "DRAW") {
    return "It's a draw"
  }

  if (game.result === "X_WIN" || game.result === "O_WIN") {
    return game.winnerId === playerId ? "You win!" : "You lost"
  }

  if (isNextMoveOurs(game, playerId)) {
    return "Your move"
  }

  return `Waiting for ${game.players.find((p) => p.id != playerId)?.name}...`
}

export default function PlayableGame(props: Props) {
  const [modalOpen, setModalOpen] = useState(false)

  const { data } = useSWR<{ currentGame: Game | null }>(
    `${SERVER_URL}/players/${props.playerId}/games/current`,
    fetcher,
    { refreshInterval: 1000 },
  )

  const onClickSquare = async (y: number, x: number) => {
    if (
      !data?.currentGame ||
      !isNextMoveOurs(data.currentGame, props.playerId) ||
      data.currentGame.board[y][x] !== null
    ) {
      return
    }

    try {
      const res = await fetch(
        `${SERVER_URL}/games/${data.currentGame.id}/moves`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            gameId: data.currentGame.id,
            playerId: props.playerId,
            moveOrder: numMoves(data.currentGame),
            row: y,
            col: x,
          }),
        },
      )
      const newData = await res.json()

      mutate(
        `${SERVER_URL}/players/${props.playerId}/games/current`,
        { currentGame: newData },
        false,
      )
    } catch (e) {
      console.error(e)
    }
  }

  const startNewGame = async ({
    boardSize,
    winLength,
    opponentId,
  }: {
    boardSize: number
    winLength: number
    opponentId: number
  }) => {
    try {
      const res = await fetch(`${SERVER_URL}/games`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          players: [props.playerId, opponentId],
          boardSize,
          winLength,
        }),
      })
      const newData = await res.json()

      mutate(
        `${SERVER_URL}/players/${props.playerId}/games/current`,
        { currentGame: newData },
        false,
      )

      setModalOpen(false)
    } catch (e) {
      console.error(e)
    }
  }

  if (!data) {
    return <div />
  }

  return (
    <div className="flex flex-col gap-10 items-center">
      {data.currentGame ? (
        <>
          <Board
            board={data.currentGame.board}
            nextSymbol={numMoves(data.currentGame) % 2 === 0 ? "X" : "O"}
            disabled={!isNextMoveOurs(data.currentGame, props.playerId)}
            onClickSquare={onClickSquare}
          />

          <div className="text-xl">
            {getResultText(data.currentGame, props.playerId)}
          </div>
        </>
      ) : null}

      {!data.currentGame || data.currentGame.result !== "ONGOING" ? (
        <button
          className="px-4 py-2 rounded-md border border-gray-400 text-gray-800 hover:bg-gray-100 w-64"
          onClick={() => setModalOpen(true)}
        >
          New game
        </button>
      ) : null}

      {modalOpen ? (
        <NewGameModal
          playerId={props.playerId}
          onCancel={() => setModalOpen(false)}
          onConfirm={startNewGame}
        />
      ) : null}
    </div>
  )
}
