# Rtemis

A Telegram-based security utility bot built with TypeScript and Cloudflare Workers.

Rtemis provides a collection of security and reconnaissance tools through a simple Telegram interface. It currently focuses on JWT analysis and basic network reconnaissance, with plans for future expansion.

## Features

- **JWT Decoder:** Decode and inspect JWT tokens to view their payload.
- **HTTP Request Inspection:** Send HTTP requests and inspect response headers.

## Prerequisites

Before getting started, make sure you have:

- Node.js installed
- npm installed
- A Telegram Bot Token (from [@BotFather](https://t.me/BotFather))
- A Cloudflare account
- Wrangler CLI

## Installation

Clone the repository:

```bash
git clone https://github.com/ReZa7392j/rtemis.git
cd artemis
```

Install dependencies:

```bash
npm install
```

## Configuration

Artemis uses Cloudflare Worker Secrets to store sensitive credentials.

Add the following secrets to your Cloudflare Worker:

| Secret | Description |
|---|---|
| `TOKEN` | Telegram Bot API token |
| `SECRET` | Telegram webhook secret token |

You can configure them using Wrangler:

```bash
npx wrangler secret put TOKEN
npx wrangler secret put SECRET
```

Enter the corresponding values when prompted.

## Deployment

Deploy the Worker to Cloudflare:

```bash
npx wrangler deploy
```

After deployment, copy your Worker URL.

## Telegram Webhook Setup

Register your Cloudflare Worker URL as the Telegram bot webhook.

Replace `<BOT_TOKEN>`, `<WORKER_URL>`, and `<WEBHOOK_SECRET>` with your actual values:

```bash
curl -X POST \
"https://api.telegram.org/bot<BOT_TOKEN>/setWebhook" \
-d "url=<WORKER_URL>" \
-d "secret_token=<WEBHOOK_SECRET>"
```

Telegram will send incoming updates to your Cloudflare Worker.

**Note:** The webhook secret token must match the `SECRET` value configured in your Worker.

## Security Notice

- Only scan systems you own or have explicit permission to test.
- JWT decoding does not verify token signatures or establish token validity.
- Never commit API tokens, secrets, or sensitive environment variables to the repository.
