import { config } from "../config.ts";

const CATEGORY_NOT_FOUND_CODE = 106;

export type Joke =
    | { type: "single"; joke: string }
    | { type: "twopart"; setup: string; delivery: string };

export const jokeApiClient = {
    async getJoke(category: string): Promise<Joke | null> {
        const url = new URL(`${config.jokeApiBaseUrl}/joke/${encodeURIComponent(category)}`);

        url.search = "safe-mode";

        const response = await fetch(url, { signal: AbortSignal.timeout(10000) });

        const data = await response.json().catch(() => null);

        if (data?.error === true && data.code === CATEGORY_NOT_FOUND_CODE) return null;

        if (!response.ok || !data || data.error !== false) {
            throw new Error(`JokeAPI returned HTTP ${response.status}`);
        }

        if (data.type === "single" && typeof data.joke === "string") {
            return { type: "single", joke: data.joke };
        }

        if (data.type === "twopart" && typeof data.setup === "string" && typeof data.delivery === "string") {
            return { type: "twopart", setup: data.setup, delivery: data.delivery };
        }

        throw new Error("Invalid joke response");
    },
};
