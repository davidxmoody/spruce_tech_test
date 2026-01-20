export type XorO = "X" | "O"

export type GameBoard = (XorO | null)[][]

export type GameResult = "X_WIN" | "O_WIN" | "DRAW" | "ONGOING"
