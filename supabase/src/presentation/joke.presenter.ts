import type { Joke } from "../adapters/joke-api.client.ts";

const FORMAT_HINT = "Формат: /joke или /joke <категория>\nНапример: /joke programming";

export const jokePresenter = {
    present(joke: Joke): string {
        if (joke.type === "twopart") return `😄 ${joke.setup}\n\n${joke.delivery}`;
        return `😄 ${joke.joke}`;
    },

    presentNotUnderstood(): string {
        return `🤔 Не понял запрос.\n${FORMAT_HINT}`;
    },

    presentCategoryNotFound(category: string): string {
        return `❌ Не нашёл шуток в категории «${category}».\n${FORMAT_HINT}`;
    },

    presentServiceError(): string {
        return "⚠️ Сервис шуток сейчас недоступен, попробуй позже.";
    },
};
