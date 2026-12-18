# AGENTS.md

Rules for humans and coding agents working in this repository.

**Main rule:** documents must match the code. When behaviour, structure or tasks change, update `docs/specs`, `docs/c4`, `docs/use-cases`, `.env.example`, `README.md` and this file in the same change.

## Platform and style

- Supabase Edge Functions, Deno, TypeScript. No build step, no external dependencies, no tests yet.
- Object literals only: no classes, no DI containers. One exported object per file, plus the types that describe its data.
- Explicit return types on all functions and methods. Relative imports with the `.ts` extension.
- File names in `supabase/src`: `<name>.<role>.ts`, both parts in kebab-case. Roles: `use-case`, `presenter`, `router`, `client` (adapters). Files without a role keep a plain name (`config.ts`).
- The exported object is the camelCase of name + role: `weather.use-case.ts` → `weatherUseCase`, `weather-api.client.ts` → `weatherApiClient`, `telegram-message.router.ts` → `telegramMessageRouter`.
- Run `deno task check` (format, lint, types) before finishing a change; `deno fmt` fixes formatting.

## Structure

| Part | Folder | Responsibility | Examples |
|---|---|---|---|
| Edge Functions | `supabase/functions/<name>/index.ts` | HTTP only: check the secret header, parse the request, call shared code, choose the HTTP status | `telegram-webhook`, `set-webhook`, `health` |
| Presentation | `supabase/src/presentation` | Command routing, splitting off the arguments, response texts (presenters). Knows nothing about HTTP requests | `telegram-message.router.ts`, `*.presenter.ts` |
| Application | `supabase/src/application` | One use case per command: validates arguments, calls adapters, chooses which presenter method to call | `weather.use-case.ts` |
| Adapters | `supabase/src/adapters` | Calls to external services: build request, check the response, validate payload, return plain data or `null` for "not found", throw on failures | `weather-api.client.ts` |
| Configuration | `supabase/src/config.ts` | Reads environment variables, throws when a required one is missing | |
| Local development | `deno.json`, `scripts/dev.ts` | `dev:*` tasks | |

## Dependency rule

- Allowed: `functions → presentation → application → adapters`. Any layer may import `config.ts`.
- Adapters import nothing from the project except `config.ts`.
- **Temporary exception:** a use case may import its own presenter from `presentation` (`application → presentation`). Only presenters, never routers.
- Presenters may import types (`import type`) from adapters to describe the data they show.
- `set-webhook` calls `telegram-api.client.ts` directly: there is no business logic for a use case.
- `health` imports nothing, so it works even when the configuration is broken.
- The router never calls a non-Telegram adapter directly. It only parses the command, calls a use case and sends the returned text through `telegram-api.client.ts`.
- A use case whose reply is not text (e.g. `/dog` photo) sends it itself through `telegram-api.client.ts` and returns `null`; it returns text only for errors. The router sends nothing for `null`.
- Exception without a use case: for unknown messages the router takes the text from `default-reply.presenter.ts` (no business logic, presentation → presentation).
- The webhook always answers 200 once the update is accepted, even if sending the reply failed (log it). A non-2xx makes Telegram redeliver the update and replies arrive late and out of order.

## Presenters

- One presenter per use case: `<command>.presenter.ts` exporting `<command>Presenter`. `default-reply.presenter.ts` has no use case.
- Presenters only build and return strings. No I/O, no adapter calls, no business decisions.
- Method names: `present(data)` for a text success (omit it when success is not text, as in `/dog`), `present<Case>()` for other outcomes (`presentUsage`, `presentServiceError`, `presentCityNotFound`, ...).
- All user-facing text lives in presenters, not in use cases, routers or functions.

## Edge Functions and configuration

- Every folder in `supabase/functions` has a `[functions.<name>]` section in `supabase/config.toml` with `verify_jwt = false`: Telegram and health checks send no Supabase JWT.
- `telegram-webhook` is protected by the `X-Telegram-Bot-Api-Secret-Token` header, compared with `WEBHOOK_SECRET`.
- `set-webhook` is public and idempotent: the address comes only from `PUBLIC_URL`, never from the request.
- Only `config.ts` reads environment variables. Required: `TELEGRAM_TOKEN`, `WEBHOOK_SECRET`, `WEATHER_API_KEY`, `PUBLIC_URL`. Optional, to simulate a failing service: `JOKE_API_BASE_URL`, `DOG_API_BASE_URL`.
- Production secrets live in Supabase, local ones in `.env.local` (git-ignored). Only `.env.example` is committed. Never log tokens or request URLs that contain them.
- Keep the config in `supabase/config.toml`; do not add `config.jsonc`, it would take precedence.

## Local development and deploy

- `deno task dev:start` starts the minimal stack in Docker (Postgres and Kong; Edge Runtime is started by `supabase functions serve`), the tunnel and the functions, then registers the webhook if the tunnel address changed. `deno task dev:stop` stops everything.
- Use a separate dev bot locally. The production bot token must never be in `.env.local`.
- `deno task deploy` deploys all functions to the linked Supabase project. Ask the owner before deploying or changing secrets.

## Adding a command

Follow the `/weather` path: `<service>-api.client.ts` → `<command>.use-case.ts` → `<command>.presenter.ts` → regex and branch in `telegram-message.router.ts` → `/start` and default reply texts → spec in `docs/specs` → diagrams in `docs/c4` (context, container, deployment, `component/<command>.puml`).

## Design decisions

| Topic | Decision |
|---|---|
| `/joke` category | Not validated locally: any single word up to 50 characters goes to JokeAPI; `error: true, code: 106` → "category not found" (covers unknown categories and categories without safe jokes, e.g. `Dark`). Other errors → "service unavailable". |
| `/joke` extra words | More than one word after the command → "not understood" with the format hint. |
| `/convert` | `<amount> <from> <to>` per spec; Frankfurter `quotes` param. |
| `/start` | Greets by Telegram `first_name`, without a name if it is missing. |
| `/dog` photo | `dog.use-case` gets the URL from Dog CEO and calls `sendPhoto` itself, so "Telegram rejected the photo" is handled in the use case with its own presenter text. Words after `/dog` are ignored; no caption. |
| `/dog` response check | Adapter accepts only `status: "success"` with an `https://` URL in `message`; anything else is "service unavailable". |

## Diagrams

PlantUML sources only, in `docs/c4` and `docs/use-cases`; do not commit generated SVG or PNG. Production and local deployment stay in separate files.
