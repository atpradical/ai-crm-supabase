import { config } from "../config.ts";

export interface CurrentWeather {
    city: string;
    country?: string;
    temperature: number;
    condition: string;
}

export const weatherApiClient = {
    async getCurrent(city: string): Promise<CurrentWeather | null> {
        const url = new URL("https://api.weatherapi.com/v1/current.json");

        url.search = new URLSearchParams({ key: config.weatherApiKey, q: city, lang: "ru", aqi: "no" }).toString();

        const response = await fetch(url, { signal: AbortSignal.timeout(10000) });

        if (!response.ok) {
            const data = await response.json().catch(() => null);
            if (data?.error?.code === 1006) return null;
            throw new Error(`Weather API returned HTTP ${response.status}`);
        }

        const data = await response.json();

        if (
            typeof data.location?.name !== "string" || !Number.isFinite(data.current?.temp_c) ||
            typeof data.current?.condition?.text !== "string"
        ) {
            throw new Error("Invalid weather response");
        }

        return {
            city: data.location.name,
            country: data.location.country,
            temperature: data.current.temp_c,
            condition: data.current.condition.text,
        };
    },
};
