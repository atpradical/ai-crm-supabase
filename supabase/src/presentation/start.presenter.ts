export const startPresenter = {
    present(firstName?: string): string {
        const greeting = firstName ? `👋 Привет, ${firstName}!` : "👋 Привет!";
        return `${greeting} Я умею конвертировать валюты, показывать погоду, шутить и присылать фото собак.\nПопробуй, например:\n/convert 100 USD EUR\n/weather Минск\n/joke programming\n/dog`;
    },
};
