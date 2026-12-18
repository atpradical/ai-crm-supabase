// Local development helper. Run it through "deno task dev:*", see deno.json.

const ENV_FILE = ".env.local";
const REQUIRED_VARIABLES = ["TELEGRAM_TOKEN", "WEBHOOK_SECRET", "WEATHER_API_KEY"];

const STATE_DIR = ".dev";
const TUNNEL_PID_FILE = `${STATE_DIR}/tunnel.pid`;
const REGISTERED_URL_FILE = `${STATE_DIR}/registered-url`;

// Gateway of the local stack, [api] port in supabase/config.toml.
const LOCAL_URL = "http://127.0.0.1:54321";
// Local service address where cloudflared reports the public address of the tunnel.
const TUNNEL_INFO_ADDRESS = "127.0.0.1:54340";

function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

async function readFileOrEmpty(path: string): Promise<string> {
    try {
        return (await Deno.readTextFile(path)).trim();
    } catch (error) {
        if (error instanceof Deno.errors.NotFound) return "";
        throw error;
    }
}

async function run(command: string, args: string[]): Promise<void> {
    const { success } = await new Deno.Command(command, { args, stdin: "inherit", stdout: "inherit", stderr: "inherit" }).output();
    if (!success) throw new Error(`"${command} ${args.join(" ")}" failed`);
}

async function checkTools(): Promise<void> {
    for (const [command, arg] of [["docker", "info"], ["supabase", "--version"], ["cloudflared", "--version"]]) {
        const result = await new Deno.Command(command, { args: [arg], stdout: "null", stderr: "null" }).output().catch(() => null);
        if (!result?.success) throw new Error(`"${command} ${arg}" failed. Check that ${command} is installed and running`);
    }
}

async function checkEnvFile(): Promise<void> {
    const content = await readFileOrEmpty(ENV_FILE);
    const missing = REQUIRED_VARIABLES.filter((name) => !new RegExp(`^${name}=[^\\S\\n]*\\S`, "m").test(content));
    if (missing.length > 0) throw new Error(`Fill in ${missing.join(", ")} in ${ENV_FILE}. See .env.example`);
}

async function savePublicUrl(url: string): Promise<void> {
    const content = await Deno.readTextFile(ENV_FILE);
    const line = `PUBLIC_URL=${url}`;
    const updated = /^PUBLIC_URL=.*$/m.test(content) ? content.replace(/^PUBLIC_URL=.*$/m, line) : `${content.trimEnd()}\n${line}\n`;
    if (updated !== content) await Deno.writeTextFile(ENV_FILE, updated);
}

async function getTunnelUrl(): Promise<string | null> {
    try {
        const response = await fetch(`http://${TUNNEL_INFO_ADDRESS}/quicktunnel`, { signal: AbortSignal.timeout(2000) });
        const { hostname } = await response.json();
        return hostname ? `https://${hostname}` : null;
    } catch {
        return null;
    }
}

// Reuses a running tunnel, otherwise starts a new one that keeps working after this script ends.
async function openTunnel(): Promise<string> {
    let url = await getTunnelUrl();

    if (!url) {
        await Deno.mkdir(STATE_DIR, { recursive: true });
        new Deno.Command("cloudflared", {
            args: ["tunnel", "--url", LOCAL_URL, "--metrics", TUNNEL_INFO_ADDRESS, "--pidfile", TUNNEL_PID_FILE],
            stdin: "null",
            stdout: "null",
            stderr: "null",
            detached: true,
        }).spawn().unref();

        for (let attempt = 0; attempt < 30 && !url; attempt++) {
            await sleep(1000);
            url = await getTunnelUrl();
        }
        if (!url) throw new Error("The tunnel did not start in 30 seconds");
    }

    await savePublicUrl(url);
    console.log(`Tunnel: ${url}`);
    return url;
}

async function closeTunnel(): Promise<void> {
    // The PID file may be outdated, so kill the process only when our tunnel really answers.
    const pid = Number(await readFileOrEmpty(TUNNEL_PID_FILE));
    if (pid && await getTunnelUrl()) {
        Deno.kill(pid, "SIGTERM");
        console.log("Tunnel stopped");
    }
}

async function waitForFunctions(): Promise<void> {
    // Up to 5 minutes: the first run downloads the Edge Runtime image.
    for (let attempt = 0; attempt < 300; attempt++) {
        const response = await fetch(`${LOCAL_URL}/functions/v1/health`, { signal: AbortSignal.timeout(5000) }).catch(() => null);
        await response?.body?.cancel();
        if (response?.ok) return;
        await sleep(1000);
    }
    throw new Error("Edge Functions did not start in time");
}

async function registerWebhook(url: string): Promise<void> {
    // Telegram may need some time to see the address of a new tunnel.
    for (let attempt = 0; attempt < 10; attempt++) {
        const response = await fetch(`${LOCAL_URL}/functions/v1/set-webhook`, { method: "POST" });
        await response.body?.cancel();
        if (response.ok) {
            await Deno.writeTextFile(REGISTERED_URL_FILE, url);
            console.log("Webhook registered");
            return;
        }
        await sleep(3000);
    }
    throw new Error("Failed to register the webhook. Check TELEGRAM_TOKEN in .env.local");
}

async function start(): Promise<void> {
    await checkTools();
    await checkEnvFile();
    await run("deno", ["task", "dev:stack"]);
    const url = await openTunnel();

    // Ctrl+C goes to the functions process too: let it finish cleanly instead of exiting first.
    Deno.addSignalListener("SIGINT", () => {});
    const functions = new Deno.Command("deno", { args: ["task", "dev:functions"] }).spawn();

    try {
        await Promise.race([
            waitForFunctions(),
            functions.status.then(() => {
                throw new Error("The functions process stopped, see its output above");
            }),
        ]);
        if (await readFileOrEmpty(REGISTERED_URL_FILE) === url) {
            console.log("Webhook is already registered for this tunnel");
        } else {
            await registerWebhook(url);
        }
        console.log("Ready: write to the dev bot. Ctrl+C stops the functions, deno task dev:stop stops the rest");
    } catch (error) {
        functions.kill("SIGTERM");
        await functions.status;
        throw error;
    }

    await functions.status;
}

async function stop(): Promise<void> {
    await closeTunnel();
    await run("supabase", ["stop"]);
}

async function registerCurrentTunnel(): Promise<void> {
    const url = await getTunnelUrl();
    if (!url) throw new Error("The tunnel is not running. Run deno task dev:tunnel first");
    await registerWebhook(url);
}

const commands: Record<string, () => Promise<unknown>> = {
    start,
    stop,
    tunnel: async () => {
        await checkEnvFile();
        await openTunnel();
    },
    webhook: registerCurrentTunnel,
};

try {
    const command = commands[Deno.args[0]];
    if (!command) throw new Error(`Unknown command. Use one of: ${Object.keys(commands).join(", ")}`);
    await command();
    Deno.exit(0);
} catch (error) {
    console.error(`Error: ${error instanceof Error ? error.message : error}`);
    Deno.exit(1);
}
