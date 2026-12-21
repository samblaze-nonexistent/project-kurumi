# Project Kurumi

A starter project for a Kurumi-inspired Discord chatbot and a separate web chat.
Both interfaces call the same shared AI/personality layer.

## Important

- This is a starter scaffold, not a finished public service.
- The web chat is currently a local prototype. Login, Discord OAuth, private per-user
  history, database storage, and production security still need to be added.
- The AI adapter is intentionally unconfigured. Choose a provider whose age and
  usage terms you meet, and check its current free-tier limits before using it.
- Do not try to bypass provider safeguards. The personality prompt aims to avoid
  unnecessary repetitive refusals while keeping conversations appropriate.
- Never commit `.env`, bot tokens, API keys, or database secrets to GitHub.

## Requirements

- Node.js 20 or newer
- A Discord application and bot token (for Discord mode)
- An AI provider with an OpenAI-compatible chat-completions endpoint (for AI replies)

## Setup

1. Download/extract this ZIP.
2. In the project folder, copy `.env.example` to `.env`.
3. Fill in the environment variables. Keep `.env` private.
4. Install dependencies:

   ```bash
   npm install
   ```

5. Start the website/API locally:

   ```bash
   npm start
   ```

6. Open `http://localhost:3000`.

To run the Discord bot in a second terminal:

```bash
npm run bot
```

## Discord setup

In the Discord Developer Portal:
- Create/open your application and add a Bot.
- Copy the bot token into `DISCORD_TOKEN` in `.env`.
- Enable the **Message Content Intent** if you want the bot to read ordinary
  messages in servers.
- Invite it with the minimum permissions it needs. Do not share the token.

The bot currently responds when mentioned or when someone replies to one of its
messages. It ignores bot messages.

## AI configuration

Set:
- `AI_BASE_URL` to the provider's chat-completions endpoint
- `AI_API_KEY` to the secret API key
- `AI_MODEL` to a model name supported by that provider

The adapter sends a standard `POST /chat/completions` request. Some providers use
different formats; if so, the adapter will need a small provider-specific change.

If AI settings are missing, the app returns a clear setup message instead of
pretending to generate an AI response.

## Next milestones

1. Add a provider selected under its current terms and test the shared AI adapter.
2. Add Supabase Auth (email/password + Discord OAuth).
3. Store each user's conversations separately with row-level security.
4. Require authentication for the web chat API.
5. Add rate limits, moderation/reporting controls, and deployment configuration.
6. Deploy the website and bot backend on suitable free tiers, checking current
   limits and avoiding services that can silently incur charges.

Free tiers can change or run out; this project does not guarantee permanent
zero-cost hosting or AI usage.
