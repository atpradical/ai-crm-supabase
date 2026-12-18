import { dogApiClient } from "../adapters/dog-api.client.ts";
import { telegramApiClient } from "../adapters/telegram-api.client.ts";
import { dogPresenter } from "../presentation/dog.presenter.ts";

export const dogUseCase = {
    // Sends the photo itself; returns a text reply only when something failed, otherwise null.
    async execute(chatId: number): Promise<string | null> {
        let photoUrl: string;

        try {
            photoUrl = await dogApiClient.getRandomImageUrl();
        } catch {
            return dogPresenter.presentServiceError();
        }

        try {
            await telegramApiClient.sendPhoto(chatId, photoUrl);
            return null;
        } catch (error) {
            console.error("Failed to send dog photo:", error instanceof Error ? error.message : error);
            return dogPresenter.presentSendPhotoError();
        }
    },
};
