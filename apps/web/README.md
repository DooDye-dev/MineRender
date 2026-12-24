# MineRender scene editor

Interactive scene editor for trying out the library. From the repository root, run
`yarn dev:web`, then open `http://127.0.0.1:3000/editor/`.

See [src/editor/README.md](src/editor/README.md) for editing, import/export, mods,
and embed instructions.

```sh
yarn dev:web                       # http://127.0.0.1:3000/editor/
yarn dev:web --host 0.0.0.0 --port 4000
yarn workspace @minerender/web typecheck
yarn workspace @minerender/web typecheck:editor
```

## Standalone HTML

`yarn workspace @minerender/web build:standalone` generates `editor-standalone.html`,
a single self-contained file with the editor CSS and JavaScript (including the
MineRender and three.js bundles) inlined. Upload only this file to a static host;
Minecraft vanilla assets and mod JARs are still fetched from their URLs at runtime.
Set `EMBED_URL` when building to change the embed host used by **Copy embed**.
