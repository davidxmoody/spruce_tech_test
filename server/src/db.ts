import Database from "better-sqlite3"
import path from "path"
import calculateResult from "./logic/calculateResult"
import { GameBoard } from "./logic/types"

const db = new Database(path.resolve(__dirname, "../data.sqlite"))

db.exec(`
  CREATE TABLE IF NOT EXISTS players (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS games (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    board_size INTEGER NOT NULL,
    win_length INTEGER NOT NULL,
    result TEXT NOT NULL,
    winner_id INTEGER REFERENCES players(id),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS game_players (
    game_id INTEGER NOT NULL REFERENCES games(id),
    player_id INTEGER NOT NULL REFERENCES players(id),
    player_order INTEGER NOT NULL,
    PRIMARY KEY(game_id, player_id)
  );

  CREATE TABLE IF NOT EXISTS moves (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    game_id INTEGER NOT NULL REFERENCES games(id),
    move_order INTEGER NOT NULL,
    player_id INTEGER NOT NULL REFERENCES players(id),
    row INTEGER NOT NULL,
    col INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`)

export function createPlayer(name: string) {
  const stmt = db.prepare("INSERT INTO players (name) VALUES (?) RETURNING *")
  return stmt.get(name)
}

export function getPlayer(id: number) {
  const stmt = db.prepare("SELECT * FROM players WHERE id = ?")
  return stmt.get(id)
}

export function getAllPlayersWithStats() {
  const stmt = db.prepare(`
    SELECT
      p.id,
      p.name,
      SUM(CASE WHEN g.result = 'ONGOING' THEN 1 ELSE 0 END) AS ongoing,
      SUM(CASE WHEN g.result = 'DRAW' THEN 1 ELSE 0 END) AS draws,
      SUM(CASE WHEN g.result IN ('X_WIN', 'O_WIN') AND p.id = g.winner_id THEN 1 ELSE 0 END) AS wins,
      SUM(CASE WHEN g.result IN ('X_WIN', 'O_WIN') AND p.id != g.winner_id THEN 1 ELSE 0 END) AS losses
    FROM players p
    LEFT JOIN game_players gp ON p.id = gp.player_id
    LEFT JOIN games g ON g.id = gp.game_id
    GROUP BY p.id, p.name
    ORDER BY wins DESC
  `)
  return stmt.all()
}

export function createGame(args: {
  players: number[]
  boardSize: number
  winLength: number
}) {
  const transaction = db.transaction(() => {
    const game = db
      .prepare(
        "INSERT INTO games (board_size, win_length, result) VALUES (?, ?, ?) RETURNING id",
      )
      .get(args.boardSize, args.winLength, "ONGOING") as { id: number }

    const insertGamePlayerStmt = db.prepare(
      "INSERT INTO game_players (game_id, player_id, player_order) VALUES (?, ?, ?)",
    )

    args.players.forEach((playerId, playerOrder) => {
      insertGamePlayerStmt.run(game.id, playerId, playerOrder)
    })

    return game
  })

  return transaction()
}

function createEmptyBoard(size: number): GameBoard {
  return Array.from({ length: size }, () =>
    Array.from({ length: size }, () => null),
  )
}

export function getGame(id: number) {
  const stmt = db.prepare(`
    SELECT
      g.id,
      g.board_size,
      g.win_length,
      g.result,
      g.winner_id,

      COALESCE(
        (
          SELECT json_group_array(
            json_object(
              'order', m.move_order,
              'playerId', m.player_id,
              'row', m.row,
              'col', m.col
            )
          )
          FROM moves m
          WHERE m.game_id = g.id
        ), '[]'
      ) AS moves,

      (
        SELECT json_group_array(
          json_object(
            'id', id,
            'name', name
          )
        )
        FROM (
          SELECT p.id, p.name
          FROM game_players gp
          LEFT JOIN players p ON gp.player_id = p.id
          WHERE gp.game_id = g.id
          ORDER BY gp.player_order ASC
        )
      ) AS players

    FROM games g
    WHERE g.id = ?
  `)

  const game = stmt.get(id) as any

  const board = createEmptyBoard(game.board_size)
  for (const move of JSON.parse(game.moves)) {
    board[move.row][move.col] = move.order % 2 == 0 ? "X" : "O"
  }

  return {
    id: game.id,
    boardSize: game.board_size,
    winLength: game.win_length,
    result: game.result,
    winnerId: game.winner_id,
    players: JSON.parse(game.players),
    board,
  }
}

export function makeMove(args: {
  gameId: number
  playerId: number
  moveOrder: number
  row: number
  col: number
}) {
  // This is starting to get a bit messy now, it's unnecessarily fetching the
  // game more than it needs to and is making moves without validating them.

  const transaction = db.transaction(() => {
    db.prepare(
      "INSERT INTO moves (game_id, player_id, move_order, row, col) VALUES (?, ?, ?, ?, ?)",
    ).run(args.gameId, args.playerId, args.moveOrder, args.row, args.col)

    const game = getGame(args.gameId)
    const result = calculateResult(game.board, game.winLength)

    let winnerId = null
    if (result === "X_WIN") {
      winnerId = game.players[0].id
    } else if (result === "O_WIN") {
      winnerId = game.players[1].id
    }

    db.prepare("UPDATE games SET result = ?, winner_id = ? WHERE id = ?").run(
      result,
      winnerId,
      args.gameId,
    )

    return getGame(args.gameId)
  })

  return transaction()
}

export function getPlayerCurrentGame(playerId: number) {
  const mostRecentOngoingGame = db
    .prepare(
      `SELECT g.id
       FROM games g
       LEFT JOIN game_players gp ON g.id = gp.game_id
       WHERE gp.player_id = ? and g.result = 'ONGOING'
       ORDER BY g.created_at DESC
       LIMIT 1`,
    )
    .get(playerId) as undefined | { id: number }

  if (!mostRecentOngoingGame) {
    return { currentGame: null }
  }

  return { currentGame: getGame(mostRecentOngoingGame.id) }
}
