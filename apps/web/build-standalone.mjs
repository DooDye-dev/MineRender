import * as esbuild from 'esbuild';
import { polyfillNode } from "esbuild-plugin-polyfill-node";
import { readFile, writeFile } from "node:fs/promises";

const result = await esbuild.build({
    entryPoints: ["src/editor/script.ts"],
    bundle: true,
    write: false,
    target: ['es2020'],
    format: 'esm',
    minify: true,
    define: {
        MINERENDER_EMBED_URL: JSON.stringify(process.env.EMBED_URL ?? "https://minerender.org/embed/"),
    },
    plugins: [
        polyfillNode({
            polyfills: { zlib: true },
        }),
    ],
    logLevel: "info",
});

const js = result.outputFiles[0].text.replace(/<\/script/gi, () => "<\\/script");
const css = await readFile("src/editor/style.css", "utf8");
let html = await readFile("src/editor/index.html", "utf8");
html = html.replace('<link rel="stylesheet" href="style.css">', () => `<style>\n${css}\n</style>`);
html = html.replace('<script type="module" src="script.bundle.js"></script>', () => `<script type="module">\n${js}\n</script>`);
await writeFile("editor-standalone.html", html);
console.log("Wrote editor-standalone.html");
