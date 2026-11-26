export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/") {
      return new Response("Telegram Bot is running!");
    }

    return new Response("Not Found", {
      status: 404,
    });
  },
};