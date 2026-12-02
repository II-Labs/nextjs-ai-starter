'use client'

import { useState } from 'react'

export default function Chat() {
  const [answer, setAnswer] = useState('')
  const [busy, setBusy] = useState(false)

  async function ask(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    setBusy(true)
    setAnswer('Waiting for Groq…')
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-App-Passcode': fields.get('passcode') },
        body: JSON.stringify({ prompt: fields.get('prompt') }),
      })
      const data = await response.json()
      setAnswer(data.text || data.error || 'The request did not complete.')
    } catch {
      setAnswer('Could not reach the server.')
    } finally { setBusy(false) }
  }

  return <main>
    <h1>Ask Groq</h1>
    <form onSubmit={ask} style={{ display: 'grid', gap: 12 }}>
      <label>App passcode<br /><input name="passcode" type="password" autoComplete="off" required /></label>
      <label>Prompt<br /><textarea name="prompt" rows={5} maxLength={4000} required /></label>
      <button disabled={busy}>Send prompt</button>
    </form>
    <p style={{ whiteSpace: 'pre-wrap' }} role="status">{answer}</p>
  </main>
}
