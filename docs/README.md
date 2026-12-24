# Pixi Web Components documentation

Read the [online documentation](https://mcastiello.github.io/pixi-web-components/) for the API reference and interactive canvas examples. The site uses Vite and browser DOM APIs.

From the monorepo root, install the workspace and build the libraries used by the site.

```sh
pnpm install
pnpm build:packages
pnpm --filter @mcastiello/pixi-web-components-docs start
```

Open `http://localhost:5173/pixi-web-components/`. The demos use the libraries built from this workspace.

Build and preview the GitHub Pages site.

```sh
pnpm build:docs
pnpm --filter @mcastiello/pixi-web-components-docs preview
```

The build outputs `docs/dist`. Run the site checks with Chromium.

```sh
pnpm --filter @mcastiello/pixi-web-components-docs exec playwright install chromium
pnpm --filter @mcastiello/pixi-web-components-docs test:browser
```

## Storybook

Start the example catalog after building the packages. The stories run the same demos as the documentation.

```sh
pnpm build:packages
pnpm --filter @mcastiello/pixi-web-components-docs storybook
```

Open `http://localhost:6006`. Build the catalog and run its browser checks with Chromium.

```sh
pnpm --filter @mcastiello/pixi-web-components-docs build:storybook
pnpm --filter @mcastiello/pixi-web-components-docs test:storybook
```
