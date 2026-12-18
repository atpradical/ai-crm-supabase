import { config } from "../config.ts";

export const dogApiClient = {
    async getRandomImageUrl(): Promise<string> {
        const response = await fetch(`${config.dogApiBaseUrl}/breeds/image/random`, { signal: AbortSignal.timeout(10000) });

        if (!response.ok) {
            throw new Error(`Dog CEO returned HTTP ${response.status}`);
        }

        const data = await response.json();

        if (data?.status !== "success" || typeof data.message !== "string" || !data.message.startsWith("https://")) {
            throw new Error("Invalid dog image response");
        }

        return data.message;
    },
};
