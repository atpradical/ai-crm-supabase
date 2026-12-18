import { startPresenter } from "../presentation/start.presenter.ts";

export const startUseCase = {
    execute(firstName?: string): string {
        return startPresenter.present(firstName);
    },
};
