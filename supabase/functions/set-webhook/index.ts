import { config } from "../../src/config.ts";
import { telegramApiClient } from "../../src/adapters/telegram-api.client.ts";

Deno.serve(async (): Promise<Response> => {
    const url = `${config.publicUrl}/functions/v1/telegram-webhook`;

    try {
        await telegramApiClient.setWebhook(url);
    } catch (error) {
        console.error("Failed to register webhook:", error instanceof Error ? error.message : error);
        return Response.json({ message: "Failed to register webhook" }, { status: 502 });
    }

    return Response.json({ status: "ok" });
});
