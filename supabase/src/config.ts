function requireEnv(name: string): string {
    const value = Deno.env.get(name)?.trim();
    if (!value) {
        throw new Error(`Missing required environment variable ${name}. See .env.example`);
    }
    return value;
}

function readOptionalUrl(name: string, defaultValue: string): string {
    return (Deno.env.get(name)?.trim() || defaultValue).replace(/\/$/, "");
}

function readPublicUrl(): string {
    const value = requireEnv("PUBLIC_URL");
    if (!value.startsWith("https://")) {
        throw new Error("PUBLIC_URL must be a public HTTPS URL");
    }
    return value.replace(/\/$/, "");
}

export const config = {
    telegramToken: requireEnv("TELEGRAM_TOKEN"),
    webhookSecret: requireEnv("WEBHOOK_SECRET"),
    weatherApiKey: requireEnv("WEATHER_API_KEY"),
    publicUrl: readPublicUrl(),
    jokeApiBaseUrl: readOptionalUrl("JOKE_API_BASE_URL", "https://v2.jokeapi.dev"),
    dogApiBaseUrl: readOptionalUrl("DOG_API_BASE_URL", "https://dog.ceo/api"),
};
