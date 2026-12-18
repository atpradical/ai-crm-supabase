import { frankfurterApiClient } from "../adapters/frankfurter-api.client.ts";
import { convertPresenter } from "../presentation/convert.presenter.ts";

export const convertUseCase = {
    async execute(args: string): Promise<string> {
        const parts = args.trim().split(/\s+/);

        if (
            parts.length !== 3 || !/^\d+(?:[.,]\d+)?$/.test(parts[0]) || !/^[a-zA-Z]{3}$/.test(parts[1]) || !/^[a-zA-Z]{3}$/.test(parts[2])
        ) {
            return convertPresenter.presentUsage();
        }

        const amount = Number(parts[0].replace(",", "."));

        const from = parts[1].toUpperCase();

        const to = parts[2].toUpperCase();

        if (!Number.isFinite(amount) || amount <= 0 || amount > 1e12) {
            return convertPresenter.presentAmountOutOfRange();
        }

        if (from === to) return convertPresenter.present({ amount, from, to, converted: amount });

        try {
            const result = await frankfurterApiClient.getRate(from, to);

            if (!result) return convertPresenter.presentCurrencyNotFound();

            return convertPresenter.present({ amount, from, to, converted: amount * result.rate, rate: result.rate, date: result.date });
        } catch {
            return convertPresenter.presentServiceError();
        }
    },
};
