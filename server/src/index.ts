import express, { Request, Response } from "express"

const app = express()
const PORT = 3002

app.use(express.json())

app.get("/health", (_req: Request, res: Response) => {
  res.json({ ok: true })
})

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
