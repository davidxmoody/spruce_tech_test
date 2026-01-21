import React, { useState } from "react"

interface Props {
  onSubmit: (name: string) => Promise<void>
}

export default function ChooseNameForm(props: Props) {
  const [name, setName] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (name.trim() === "") return

    setLoading(true)
    try {
      await props.onSubmit(name)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2 w-64">
      <input
        type="text"
        placeholder="Enter your name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        disabled={loading}
        className="px-4 py-2 rounded-md border border-gray-400 text-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-300"
      />
      <button
        type="submit"
        disabled={loading || name.trim() === ""}
        className={`px-4 py-2 rounded-md border border-gray-400 text-gray-800 transition
          ${
            loading || name.trim() === ""
              ? "bg-gray-100 cursor-not-allowed"
              : "hover:bg-gray-100"
          }`}
      >
        {loading ? "Submitting..." : "Submit"}
      </button>
    </form>
  )
}
