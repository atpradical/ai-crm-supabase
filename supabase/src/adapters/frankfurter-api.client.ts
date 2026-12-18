export interface ExchangeRate {
    rate: number;
    date: string;
}

export const frankfurterApiClient = {
    async getRate(from: string, to: string): Promise<ExchangeRate | null> {
        const url = new URL("https://api.frankfurter.dev/v2/rates");

        url.search = new URLSearchParams({ base: from, quotes: to }).toString();

        const response = await fetch(url, { signal: AbortSignal.timeout(10000) });

        if (response.status === 404 || response.status === 400 || response.status === 422) {
            return null;
        }

        if (!response.ok) {
            throw new Error(`Frankfurter returned HTTP ${response.status}`);
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
            throw new Error("Invalid exchange rate response");
        }

        if (data.length === 0) {
            return null;
        }

        const item = data.find((rate: { base: string; quote: string }) => rate.base === from && rate.quote === to);

        if (!item || !Number.isFinite(item.rate) || item.rate <= 0 || typeof item.date !== "string") {
            throw new Error("Invalid exchange rate response");
        }

        return { rate: item.rate, date: item.date };
    },
};
