import express from "express"
import cors from "cors"
import {
  createGame,
  createPlayer,
  getAllPlayersWithStats,
  getGame,
  getPlayer,
  getPlayerCurrentGame,
  makeMove,
} from "./db"

const app = express()
const PORT = 3002

app.use(cors())
app.use(express.json())

app.get("/players", (_req, res) => {
  const players = getAllPlayersWithStats()
  res.json(players)
})

app.post("/players", (req, res) => {
  const { name } = req.body

  if (!name || typeof name !== "string") {
    return res.status(400).json({ error: "Name is required" })
  }

  try {
    const player = createPlayer(name)
    res.status(201).json(player)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: "Failed to create player" })
  }
})

app.get("/players/:id", (req, res) => {
  const id = parseInt(req.params.id, 10)
  const player = getPlayer(id)
  res.json(player)
})

app.get("/players/:id/games/current", (req, res) => {
  const id = parseInt(req.params.id, 10)
  const game = getPlayerCurrentGame(id)
  res.json(game)
})

app.post("/games", (req, res) => {
  const game = createGame(req.body)
  res.json(game)
})

app.get("/games/:id", (req, res) => {
  const id = parseInt(req.params.id, 10)
  const game = getGame(id)
  res.json(game)
})

app.post("/games/:id/moves", (req, res) => {
  const gameId = parseInt(req.params.id, 10)
  const game = makeMove({ gameId, ...req.body })
  res.json(game)
})

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
