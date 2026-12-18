import { telegramApiClient } from "../adapters/telegram-api.client.ts";
import { convertUseCase } from "../application/convert.use-case.ts";
import { dogUseCase } from "../application/dog.use-case.ts";
import { jokeUseCase } from "../application/joke.use-case.ts";
import { startUseCase } from "../application/start.use-case.ts";
import { weatherUseCase } from "../application/weather.use-case.ts";
import { defaultReplyPresenter } from "./default-reply.presenter.ts";

export interface TelegramUpdate {
    update_id: number;
    message?: {
        chat: { id: number };
        from?: { first_name?: string };
        text?: string;
    };
}

export const telegramMessageRouter = {
    async handle(update: TelegramUpdate): Promise<void> {
        const message = update?.message;

        if (!message?.chat?.id) return;

        const text = typeof message.text === "string" ? message.text.trim() : "";

        const match = text.match(/^\/(start|weather|convert|joke|dog)(?:@[a-zA-Z0-9_]+)?(?:\s+([\s\S]*))?$/i);

        const command = match?.[1].toLowerCase();
        const args = match?.[2] ?? "";

        console.log(`Update ${update.update_id}: ${command ? `/${command}` : "default reply"}`);

        let reply: string | null;

        if (!command) {
            reply = defaultReplyPresenter.present();
        } else if (command === "start") {
            reply = startUseCase.execute(message.from?.first_name);
        } else if (command === "weather") {
            reply = await weatherUseCase.execute(args);
        } else if (command === "convert") {
            reply = await convertUseCase.execute(args);
        } else if (command === "joke") {
            reply = await jokeUseCase.execute(args);
        } else {
            reply = await dogUseCase.execute(message.chat.id);
        }

        if (!reply) return;

        try {
            await telegramApiClient.sendMessage(message.chat.id, reply);
        } catch (error) {
            // Do not rethrow: a non-2xx answer makes Telegram redeliver the update, so old replies arrive late.
            console.error(`Failed to send reply to update ${update.update_id}:`, error instanceof Error ? error.message : error);
        }
    },
};
