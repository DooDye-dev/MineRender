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
a single self-contained file with the editor and embed CSS and JavaScript (including the
MineRender and three.js bundles) inlined. Open it normally to use the editor. Open it
with embed parameters such as `?block=minecraft:stone` or `#scene=...` to display only
the scene. **Copy iframe** uses this same file URL in the standalone build. Minecraft
vanilla assets and mod JARs are still fetched from their URLs at runtime. Set `EMBED_URL`
when building the regular web workspace to change its embed destination.
