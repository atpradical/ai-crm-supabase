export const defaultReplyPresenter = {
    present(): string {
        return "Рад буду помочь, выбери команду:\n/start - приветствие\n/convert <сумма> <из валюты> <в валюту> - конвертация, например /convert 100 USD EUR\n/weather <город> - погода сейчас, например /weather Минск\n/joke [категория] - шутка, например /joke programming\n/dog - случайное фото собаки";
    },
};
