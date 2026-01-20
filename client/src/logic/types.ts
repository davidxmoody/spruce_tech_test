export type XorO = "X" | "O"

export type GameBoard = (XorO | undefined)[][]

export type GameResult = "X_WIN" | "O_WIN" | "DRAW" | "ONGOING"
