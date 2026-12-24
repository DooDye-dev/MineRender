import { ArchiveAssetSource, AssetLoader } from "minerender/browser";

const MAX_MOD_BYTES = 64 * 1024 * 1024;
const pending = new Map<string, Promise<void>>();

async function fetchMod(url: string, signal: AbortSignal): Promise<void> {
    const response = await fetch(url, {
        signal: AbortSignal.any([signal, AbortSignal.timeout(30000)]),
        credentials: "omit"
    });
    try {
        if (!response.ok) throw new Error(`Mod request failed (HTTP ${response.status})`);
        if (new URL(response.url).protocol !== "https:") throw new Error("Mod URLs must use HTTPS");
        if (Number(response.headers.get("content-length")) > MAX_MOD_BYTES) throw new Error("Mod JAR exceeds 64 MiB");
    } catch (error) {
        await response.body?.cancel().catch(() => {});
        throw error;
    }
    const blob = await response.blob();
    if (blob.size > MAX_MOD_BYTES) throw new Error("Mod JAR exceeds 64 MiB");
    AssetLoader.addSource(`mod:${url}`, ArchiveAssetSource.blob(blob));
}

/**
 * Registers each mod JAR as an asset source so scene objects can use modded
 * block, item, and entity IDs. Successful loads are cached by URL; failures
 * are evicted so a later call retries.
 */
export function loadModSources(urls: string[], signal: AbortSignal): Promise<void> {
    signal.throwIfAborted();
    const loads = urls.map(url => {
        let promise = pending.get(url);
        if (!promise) {
            promise = fetchMod(url, signal).catch(error => {
                pending.delete(url);
                throw error;
            });
            pending.set(url, promise);
        }
        return promise;
    });
    return Promise.all(loads).then(() => undefined);
}
