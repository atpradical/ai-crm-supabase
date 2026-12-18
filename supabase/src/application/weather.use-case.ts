import { weatherApiClient } from "../adapters/weather-api.client.ts";
import { weatherPresenter } from "../presentation/weather.presenter.ts";

export const weatherUseCase = {
    async execute(args: string): Promise<string> {
        const city = args.trim();

        if (!city || city.length > 100) return weatherPresenter.presentUsage();

        try {
            const weather = await weatherApiClient.getCurrent(city);

            if (!weather) return weatherPresenter.presentCityNotFound();

            return weatherPresenter.present(weather);
        } catch {
            return weatherPresenter.presentServiceError();
        }
    },
};
