export const dogPresenter = {
    presentServiceError(): string {
        return "⚠️ Сервис с фото собак сейчас недоступен, попробуй позже.";
    },

    presentSendPhotoError(): string {
        return "⚠️ Не получилось отправить фото, попробуй ещё раз.";
    },
};
