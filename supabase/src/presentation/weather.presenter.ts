import type { CurrentWeather } from "../adapters/weather-api.client.ts";

export const weatherPresenter = {
    present(weather: CurrentWeather): string {
        return `Погода сейчас: ${weather.city}${
            weather.country ? `, ${weather.country}` : ""
        }\n🌡 ${weather.temperature} °C, ${weather.condition}`;
    },

    presentUsage(): string {
        return "Укажите город: /weather Минск";
    },

    presentCityNotFound(): string {
        return "Не удалось найти этот город. Проверьте название и попробуйте ещё раз.";
    },

    presentServiceError(): string {
        return "Не удалось получить погоду. Попробуйте позже.";
    },
};
