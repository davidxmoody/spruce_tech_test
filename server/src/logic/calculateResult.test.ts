import calculateResult from "./calculateResult"
import { GameBoard } from "./types"

describe("for a 3x3 board and 3 win length", () => {
  describe("when a player has won", () => {
    it("returns X_WIN for a horizontal X win", () => {
      const board: GameBoard = [
        [null, null, null],
        ["X", "X", "X"],
        ["O", "O", null],
      ]

      expect(calculateResult(board, 3)).toBe("X_WIN")
    })

    it("returns O_WIN for a vertical O win", () => {
      const board: GameBoard = [
        [null, "X", "O"],
        [null, "X", "O"],
        ["X", null, "O"],
      ]

      expect(calculateResult(board, 3)).toBe("O_WIN")
    })

    it("returns X_WIN for a top left diagonal X win", () => {
      const board: GameBoard = [
        ["X", "O", null],
        [null, "X", "O"],
        [null, null, "X"],
      ]

      expect(calculateResult(board, 3)).toBe("X_WIN")
    })

    it("returns O_WIN for a top right diagonal O win", () => {
      const board: GameBoard = [
        ["X", "X", "O"],
        ["X", "O", null],
        ["O", null, null],
      ]

      expect(calculateResult(board, 3)).toBe("O_WIN")
    })
  })

  describe("when the board is full and no player has won", () => {
    it("returns DRAW", () => {
      const board: GameBoard = [
        ["O", "O", "X"],
        ["X", "X", "O"],
        ["O", "X", "X"],
      ]

      expect(calculateResult(board, 3)).toBe("DRAW")
    })
  })

  describe("when the board is not full and no player has won", () => {
    it("returns ONGOING", () => {
      const board: GameBoard = [
        ["X", "O", null],
        [null, null, null],
        [null, null, null],
      ]

      expect(calculateResult(board, 3)).toBe("ONGOING")
    })
  })
})

describe("for a 5x5 board and 4 win length", () => {
  it("returns ONGOING despite there being 3 in a row", () => {
    const board: GameBoard = [
      ["X", "O", null, null, null],
      ["X", "O", null, null, null],
      ["X", null, null, null, null],
      [null, null, null, null, null],
      [null, null, null, null, null],
    ]

    expect(calculateResult(board, 4)).toBe("ONGOING")
  })

  it("returns X_WIN for a diagonal X win", () => {
    const board: GameBoard = [
      [null, "X", null, null, null],
      [null, null, "X", null, null],
      [null, null, null, "X", null],
      [null, null, null, null, "X"],
      ["O", null, "O", "O", "O"],
    ]

    expect(calculateResult(board, 4)).toBe("X_WIN")
  })
})
