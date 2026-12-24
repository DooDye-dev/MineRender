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
