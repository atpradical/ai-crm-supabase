import { config } from "../config.ts";

export const telegramApiClient = {
    async call(method: string, body: Record<string, unknown>): Promise<unknown> {
        let response: Response;

        try {
            response = await fetch(`https://api.telegram.org/bot${config.telegramToken}/${method}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
                signal: AbortSignal.timeout(10000),
            });
        } catch {
            // The original error may contain the request URL with the bot token. Keep it out of the logs.
            throw new Error(`Telegram ${method} request failed`);
        }

        const data = await response.json();
        if (!response.ok || !data.ok) {
            throw new Error(`Telegram ${method} failed (HTTP ${response.status})`);
        }
        return data.result;
    },

    async sendMessage(chatId: number, text: string): Promise<void> {
        await this.call("sendMessage", { chat_id: chatId, text });
    },

    async sendPhoto(chatId: number, photoUrl: string): Promise<void> {
        await this.call("sendPhoto", { chat_id: chatId, photo: photoUrl });
    },

    async setWebhook(url: string): Promise<void> {
        await this.call("setWebhook", { url, secret_token: config.webhookSecret });
    },
};
