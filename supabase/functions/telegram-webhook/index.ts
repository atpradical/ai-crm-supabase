import { config } from "../../src/config.ts";
import { telegramMessageRouter } from "../../src/presentation/telegram-message.router.ts";

Deno.serve(async (request: Request): Promise<Response> => {
    const secret = request.headers.get("X-Telegram-Bot-Api-Secret-Token");

    if (secret !== config.webhookSecret) {
        return Response.json({ message: "Unauthorized" }, { status: 401 });
    }

    let update;

    try {
        update = await request.json();
    } catch {
        return Response.json({ message: "Invalid JSON" }, { status: 400 });
    }

    await telegramMessageRouter.handle(update);

    return Response.json({});
});
