import * as esbuild from 'esbuild';
import { polyfillNode } from "esbuild-plugin-polyfill-node";
import { readFile, writeFile } from "node:fs/promises";

const result = await esbuild.build({
    entryPoints: ["standalone.mjs"],
    bundle: true,
    write: false,
    target: ['es2020'],
    format: 'esm',
    minify: true,
    define: {
        MINERENDER_EMBED_URL: JSON.stringify(process.env.EMBED_URL ?? "https://minerender.org/embed/"),
        MINERENDER_STANDALONE: "true",
    },
    plugins: [
        polyfillNode({
            polyfills: { zlib: true },
        }),
    ],
    logLevel: "info",
});

function body(html) {
    const match = /<body[^>]*>([\s\S]*?)<\/body>/i.exec(html);
    if (!match) throw new Error("HTML body not found.");
    return match[1].replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, () => "").trim();
}

function style(html) {
    const match = /<style[^>]*>([\s\S]*?)<\/style>/i.exec(html);
    if (!match) throw new Error("HTML style not found.");
    return match[1];
}

const js = result.outputFiles[0].text.replace(/<\/script/gi, () => "<\\/script");
const editorCss = await readFile("src/editor/style.css", "utf8");
const editorHtml = await readFile("src/editor/index.html", "utf8");
const embedHtml = await readFile("../embed/src/index.html", "utf8");
const html = `<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>MineRender</title>
    <style id="editor-style">${editorCss}</style>
    <style id="embed-style" disabled>${style(embedHtml)}</style>
    <script type="module">${js}</script>
</head>
<body>
    <template id="editor-template">${body(editorHtml)}</template>
    <template id="embed-template">${body(embedHtml)}</template>
</body>
</html>
`;
await writeFile("editor-standalone.html", html);
console.log("Wrote editor-standalone.html");
