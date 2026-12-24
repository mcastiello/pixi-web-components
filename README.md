![Pixi Web Components](./docs/public/static/assets/pixi-web-components.png)

# Pixi Web Components

[Read the documentation on GitHub Pages](https://mcastiello.github.io/pixi-web-components/)

Build a PixiJS 8 scene with custom elements. A `<pixi-canvas>` owns the renderer, frame loop, asset loading, and resizing. Its descendants describe the scene with HTML attributes, JavaScript properties, and CSS. Standard HTML can sit alongside the scene in a Pixi HTML container.

## Workspace

| Project | Purpose |
| --- | --- |
| [@mcastiello/pixi-web-components](packages/pixi-web-components/README.md) | Canvas, containers, sprites, graphics, textures, and filters |
| [@mcastiello/pixi-web-components-particles](packages/pixi-web-components-particles/README.md) | Particle emitters using PixiJS's native `ParticleContainer` |
| [@mcastiello/pixi-web-components-spine](packages/pixi-web-components-spine/README.md) | Spine skeleton animations |
| [@mcastiello/pixi-web-components-tween](packages/pixi-web-components-tween/README.md) | Tween animations |
| [Documentation](docs/README.md) | Site, API reference, and interactive examples |

## Development

Use Node.js 24 and the pnpm version pinned in `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm typecheck
pnpm lint
pnpm test
```

Run `pnpm build:docs` to build the site and its workspace dependencies. Run `pnpm test:docs` to test that build in Chromium. The [docs README](docs/README.md) covers browser setup and local preview.

Run `pnpm storybook` to explore documentation examples independently. Run `pnpm build:storybook` and `pnpm test:storybook` to build and check the stories in Chromium. Run `pnpm test:coverage` for the Jest coverage report.

## Releases and GitHub Pages

Run `pnpm changeset` when changing a published package. On a push to `main`, the version workflow consumes pending changesets and pushes the package versions, changelogs, and lockfile. It dispatches the release workflow for that commit. The release workflow validates the commit, builds and tests the packages, publishes changed versions to npm, and creates GitHub releases.

Create a `main-push` environment restricted to `main`. Set the `RELEASE_APP_CLIENT_ID` variable and `RELEASE_APP_PRIVATE_KEY` secret for an installed GitHub App with **Contents** read and write access. Add the App to the `main` branch ruleset bypass list with **Always allow** so it can push the version commit.

For the first publication, provide an `NPM_TOKEN` repository secret with publish access to the scoped packages. Then configure `mcastiello/pixi-web-components` and `release.yml` as the trusted publisher for each package. [npm trusted publishing setup](https://docs.npmjs.com/trusted-publishers/)

Set the repository's Pages source to **GitHub Actions**. The documentation workflow builds and tests the site on pushes to `main` and deploys to [GitHub Pages](https://mcastiello.github.io/pixi-web-components/).
