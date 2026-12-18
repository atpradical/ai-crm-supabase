interface Conversion {
    amount: number;
    from: string;
    to: string;
    converted: number;
    rate?: number;
    date?: string;
}

export const convertPresenter = {
    present({ amount, from, to, converted, rate, date }: Conversion): string {
        const formatted = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 }).format(converted);
        if (!rate) return `${amount} ${from} = ${formatted} ${to}`;
        return `${amount} ${from} ≈ ${formatted} ${to}\nКурс: 1 ${from} = ${rate} ${to} (${date})`;
    },

    presentUsage(): string {
        return "Укажите сумму и две валюты: /convert 100 USD EUR";
    },

    presentAmountOutOfRange(): string {
        return "Укажите сумму больше нуля и не больше 1000000000000.";
    },

    presentCurrencyNotFound(): string {
        return "Не удалось найти курс для этих валют. Проверьте коды, например USD и EUR.";
    },

    presentServiceError(): string {
        return "Не удалось получить курс валют. Попробуйте позже.";
    },
};
