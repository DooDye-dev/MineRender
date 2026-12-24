import test from "ava";
import type { ExecutionContext } from "ava";
import { ArchiveAssetSource, AssetLoader } from "minerender/browser";
import { loadModSources } from "../src/mods";

function response(body: BodyInit | null, init?: ResponseInit, url = "https://cdn.example/mod.jar"): Response {
    const result = new Response(body, init);
    Object.defineProperty(result, "url", { value: url });
    return result;
}

function mockFetch(t: ExecutionContext, handler: typeof fetch): void {
    const original = globalThis.fetch;
    globalThis.fetch = handler;
    t.teardown(() => { globalThis.fetch = original; });
}

function mockAddSource(t: ExecutionContext, added: Array<[string, unknown]>): void {
    const original = AssetLoader.addSource;
    AssetLoader.addSource = ((key: string, source: unknown) => { added.push([key, source]); }) as typeof AssetLoader.addSource;
    t.teardown(() => { AssetLoader.addSource = original; });
}

const signal = () => new AbortController().signal;

test.serial("loadModSources fetches each JAR without credentials and registers an archive source", async t => {
    const added: Array<[string, unknown]> = [];
    mockAddSource(t, added);
    const urls: string[] = [];
    mockFetch(t, async (url, options) => {
        urls.push(String(url));
        t.is(options?.credentials, "omit");
        return response(new Uint8Array([1, 2, 3]));
    });
    await loadModSources(["https://cdn.example/a.jar", "https://cdn.example/b.jar"], signal());
    t.deepEqual(urls, ["https://cdn.example/a.jar", "https://cdn.example/b.jar"]);
    t.deepEqual(added.map(([key]) => key), ["mod:https://cdn.example/a.jar", "mod:https://cdn.example/b.jar"]);
    t.true(added.every(([, source]) => source instanceof ArchiveAssetSource));
});

test.serial("loadModSources caches successful loads", async t => {
    mockAddSource(t, []);
    let calls = 0;
    mockFetch(t, async () => {
        calls++;
        return response(new Uint8Array([1]));
    });
    const url = "https://cdn.example/cached.jar";
    await loadModSources([url], signal());
    await loadModSources([url], signal());
    t.is(calls, 1);
});

test.serial("loadModSources rejects HTTP errors and retries after failure", async t => {
    mockAddSource(t, []);
    let calls = 0;
    mockFetch(t, async () => {
        calls++;
        return calls === 1 ? response(null, { status: 404 }) : response(new Uint8Array([1]));
    });
    const url = "https://cdn.example/retry.jar";
    await t.throwsAsync(loadModSources([url], signal()), { message: /HTTP 404/ });
    await loadModSources([url], signal());
    t.is(calls, 2);
});

test.serial("loadModSources rejects non-HTTPS responses and oversized JARs", async t => {
    mockAddSource(t, []);
    mockFetch(t, async url => String(url).includes("large")
        ? response(new Uint8Array([1]), { headers: { "content-length": String(64 * 1024 * 1024 + 1) } })
        : response(new Uint8Array([1]), undefined, "http://cdn.example/mod.jar"));
    await t.throwsAsync(loadModSources(["https://cdn.example/large.jar"], signal()), { message: /64 MiB/ });
    await t.throwsAsync(loadModSources(["https://cdn.example/insecure.jar"], signal()), { message: /HTTPS/ });
});
