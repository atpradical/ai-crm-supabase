# Telegram-бот на Supabase Edge Functions

Учебный бот: конвертирует валюты, показывает погоду, присылает шутки и фото собак. Команды: `/start`, `/convert`, `/weather`, `/joke`, `/dog`.

## Локальный запуск

Нужны [Docker](https://docs.docker.com/get-docker/), [Deno](https://docs.deno.com/runtime/getting_started/installation/), [Supabase CLI](https://supabase.com/docs/guides/local-development/cli/getting-started), [cloudflared](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/), отдельный dev-бот от [BotFather](https://t.me/BotFather) и бесплатный ключ [WeatherAPI](https://www.weatherapi.com/).

1. Скопируйте `.env.example` в `.env.local` и заполните значения.
2. Запустите `deno task dev:start`, дождитесь строки `Ready` и напишите dev-боту.
3. `Ctrl+C` останавливает функции, `deno task dev:stop` - туннель и стек.

Если в `.env.local` сменился токен бота или секрет, а туннель остался прежним, перезапустите `dev:start` и зарегистрируйте webhook вручную: `deno task dev:webhook`.

Все задачи с описаниями: `deno task`.

## Деплой

1. Один раз: `supabase login` и `supabase link --project-ref <PROJECT_ID>`.
2. Задайте в Supabase секреты `TELEGRAM_TOKEN`, `WEBHOOK_SECRET`, `WEATHER_API_KEY` и `PUBLIC_URL` (`https://<PROJECT_ID>.supabase.co`).
3. Выполните `deno task deploy`.
4. Откройте `https://<PROJECT_ID>.supabase.co/functions/v1/set-webhook`.

После смены секретов повторите деплой, а после смены токена, `WEBHOOK_SECRET` или `PUBLIC_URL` - ещё и шаг 4.

## Документы

- [AGENTS.md](AGENTS.md) - слои, правила зависимостей и именования.
- [docs/specs](docs/specs) - спецификации команд.
- [docs/c4](docs/c4) - контекст, контейнеры, компоненты и развёртывание.
- [docs/use-cases](docs/use-cases) - сценарии `/joke` и `/dog`.
