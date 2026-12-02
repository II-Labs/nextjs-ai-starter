import { createHash, timingSafeEqual } from 'node:crypto'

function matches(given, expected) {
  const digest = value => createHash('sha256').update(value).digest()
  return timingSafeEqual(digest(given), digest(expected))
}

let nextRequestAt = 0

export async function POST(request) {
  const { IILABS_BASE_URL, GROQ_API_KEY, APP_PASSCODE } = process.env
  if (!IILABS_BASE_URL || !GROQ_API_KEY || !APP_PASSCODE || APP_PASSCODE.length < 20) {
    return Response.json({ error: 'Set the server key, API origin and a 20-character app passcode.' }, { status: 503 })
  }
  if (!matches(request.headers.get('x-app-passcode') ?? '', APP_PASSCODE)) {
    return Response.json({ error: 'Check the app passcode.' }, { status: 401 })
  }
  const input = await request.json().catch(() => null)
  if (typeof input?.prompt !== 'string' || !input.prompt.trim() || input.prompt.length > 4000) {
    return Response.json({ error: 'Enter a prompt of up to 4,000 characters.' }, { status: 400 })
  }
  if (Date.now() < nextRequestAt) return Response.json({ error: 'Wait a moment before trying again.' }, { status: 429 })
  nextRequestAt = Date.now() + 2000
  try {
    const response = await fetch(new URL('/api/ai/chat', IILABS_BASE_URL), {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(65_000),
      headers: { 'Content-Type': 'application/json', 'X-Provider-Key': GROQ_API_KEY },
      body: JSON.stringify({ provider: 'groq', messages: [{ role: 'user', content: input.prompt }] }),
    })
    const data = await response.json()
    if (response.ok && typeof data.text === 'string') return Response.json({ text: data.text })
    return Response.json({ error: data.error?.message ?? 'The API could not answer.' }, { status: response.ok ? 502 : response.status })
  } catch {
    return Response.json({ error: 'Could not reach II Labs.' }, { status: 502 })
  }
}
