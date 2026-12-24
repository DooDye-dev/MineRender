const url = new URL(location.href);
const embed = ["skin", "block", "item", "entity", "model", "src"].some(name => url.searchParams.has(name))
    || new URLSearchParams(url.hash.slice(1)).has("scene");
const template = document.getElementById(embed ? "embed-template" : "editor-template");
const editorStyle = document.getElementById("editor-style");
const embedStyle = document.getElementById("embed-style");
if (!(template instanceof HTMLTemplateElement) || !editorStyle || !embedStyle) throw new Error("Standalone templates are missing.");
document.body.replaceChildren(template.content.cloneNode(true));
if (!embed) document.getElementById("embed-url")?.closest("details")?.remove();
editorStyle.disabled = embed;
embedStyle.disabled = !embed;

async function start() {
    if (embed) await import("../embed/src/main.ts");
    else await import("./src/editor/script.ts");
}

start().catch(error => {
    const status = document.getElementById("status");
    if (status) status.textContent = error instanceof Error ? error.message : String(error);
    console.error(error);
});
