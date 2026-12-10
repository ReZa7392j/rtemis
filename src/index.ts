interface Env {
  TOKEN: string;
  SECRET: string;
}

interface TelegramUpdate {
  update_id: number;
  message?: {
    message_id: number;
    chat: {
      id: number;
    };
    text?: string;
  };
}

type commandHadler = (chatId: number, content: string, env: Env) => Promise<void>;

async function sendMessage(chatId: number, text: string, botToken: string): Promise<void> {
  const response = await fetch(
    `https://api.telegram.org/bot${botToken}/sendMessage`,
    {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({
        chat_id: chatId,
        text
      }),
    },
  );

  if (!response.ok) {
    console.error("Telegram API Error:", await response.text());
  }
}

async function makeRequest(url: string) {
  try {
    const response = await fetch(url, {
      headers: {"User-Agent": "telegram-bot"},
      signal: AbortSignal.timeout(10000)
    });

    const status = `${response.status} ${response.statusText}`;
    const headers = JSON.stringify(Object.fromEntries(response.headers), null, 2);
    const isRedirected = response.redirected;

    return `🟢 Status: ${status}\n🌐 Address: ${url}\n❓ Redirected: ${isRedirected}\n📌 Headers:\n${headers}`;
  } catch {
    return `🔴 Failed to reach ${url}`
  }
}

function parseCommand(message: string) {
  const trimmed = message.trim();
  if (!trimmed.startsWith("/")) return null;

  const spaceIndex = trimmed.search(/\s/);

  if (spaceIndex === -1) {
    return {
      command: trimmed.toLowerCase(),
      content: ""
    }
  }

  return {
    command: trimmed.slice(0, spaceIndex).toLowerCase(),
    content: trimmed.slice(spaceIndex + 1).trim(),
  }
}

const commands: Record<string, commandHadler> = {
  "/start": async ( chatId, _content, env) => {
    await sendMessage(chatId, "سلام! 👋 خوش اومدی.", env.TOKEN);
  },
  "/rand": async ( chatId, _content, env ) => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$&()[]:,?";
    const random = Array.from({ length: 10 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");

    await sendMessage(chatId, random, env.TOKEN);
  },
  "/jwt": async ( chatId, content, env ) => {
    const decode = (token: string) => decodeURIComponent(atob(token.split('.')[1].replace(/-/g,'+').replace(/_/g, '/')).split('').map(c => `%${('00' + c.charCodeAt(0).toString(16)).slice(-2)}`).join(''));
    const data = JSON.parse(decode(content));
    await sendMessage(chatId, JSON.stringify(data, null, 2), env.TOKEN);
  },
  "/req": async (chatId, content, env) => {
    let reply: string;
    !/^https?:\/\//i.test(content) 
      ? reply = "❌ Invalid address\n🔗 example: https://example.com/"
      : reply = await makeRequest(content);

    await sendMessage(chatId, reply.slice(0, 4096), env.TOKEN);
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // Health check
    if (url.pathname === "/" && request.method === "GET") {
      return new Response("Telegram Bot is running!");
    }

    // webhook endpoint
    if (url.pathname === "/webhook") {
      if (request.method !== "POST") {
        return new Response("Method Not Allowed", { status: 405 })
      }

      // Authorization
      const secret = request.headers.get("X-Telegram-Bot-Api-Secret-Token",);
      if ( secret !== env.SECRET ) {
        return new Response("Unauthorized", { status: 401 })
      }

      // Read JSON
      let update: TelegramUpdate;
      try {
        update = (await request.json()) as TelegramUpdate;
      } catch {
        return new Response("Invalid JSON", { status: 400, });
      }
      
      // Read Message
      const parsedMessage = update.message?.text ? parseCommand(update.message.text) : null;

      if (update.message && parsedMessage && Object.hasOwn(commands, parsedMessage.command)) {
        await commands[parsedMessage.command](update.message.chat.id, parsedMessage.content, env);
      }

      return new Response("OK", { status: 200, });
    }

    return new Response("Not Found", {
      status: 404,
    });
  },
};