import * as esbuild from "esbuild";
import { polyfillNode } from "esbuild-plugin-polyfill-node";
import { readFile, writeFile } from "node:fs/promises";

const result = await esbuild.build({
    entryPoints: ["src/main.ts"],
    bundle: true,
    write: false,
    minify: true,
    format: "esm",
    target: "es2020",
    plugins: [polyfillNode({ polyfills: { zlib: true } })],
    logLevel: "info",
});

const js = result.outputFiles[0].text.replace(/<\/script/gi, () => "<\\/script");
let html = await readFile("src/index.html", "utf8");
html = html.replace('<script type="module" src="./main.js"></script>', () => `<script type="module">\n${js}\n</script>`);
await writeFile("embed-standalone.html", html);
console.log("Wrote embed-standalone.html");
