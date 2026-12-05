interface Env {
  TOKEN: string;
  SECRET: string;
}

interface TelegramUpdate {
  update_id: number;
  message?: TelegramMessage;
}

interface TelegramMessage {
  message_id: number;
  chat: {
    id: number;
  };
  text?: string;
}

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

  if (response.ok) {
    console.error("Telegram API Error:", await response.text());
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

      // Read Message
      try {
        const update = (await request.json()) as TelegramUpdate;
        console.log("Telegram Update:", update);
        const message = update.message;

        if (message?.text === "/start") {
          await sendMessage(message.chat.id, "سلام! 👋 خوش اومدی.", env.TOKEN);
        }

        if (message?.text === "/rand") {
          const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$&()[]:,?";
          const random = Array.from({ length: 10 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");

          await sendMessage(message.chat.id, random, env.TOKEN);
        }

      return new Response("OK", { status: 200, });

      } catch {
        return new Response("Invalid JSON", { status: 400, });
      }
    }

    return new Response("Not Found", {
      status: 404,
    });
  },
};