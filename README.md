# Build a Next.js chat form with II Labs

The form calls a Next.js route. The route adds your Groq key and sends the request to II Labs. The key stays on the server.

1. Install Node.js 22 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`. Add your Groq key and a random passcode at least 20 characters long.
4. Run `npm run dev`, open the local address printed in the terminal and enter your passcode.

This starter is for a private demo. Before using a shared provider key in a public app, replace the shared passcode with user authentication and per-user quotas.

Iliya Soleimani made this starter with help from Codex.
