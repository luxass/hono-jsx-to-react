# hono-jsx-to-react

[![npm version][npm-version-src]][npm-version-href]
[![npm downloads][npm-downloads-src]][npm-downloads-href]
[![jsr version][jsr-version-src]][jsr-version-href]

## 📦 Installation

```sh
npm install hono-jsx-to-react hono
```

## 📚 Usage

```tsx
import { toReactNode } from "hono-jsx-to-react";

const element = <div> Hello World! </div>;
console.log(toReactNode(element));
// {
//   type: "div",
//   key: null,
//   props: {
//     children: "Hello World!"
//   },
// }
```

### Async components

If a Hono JSX tree contains a component that returns a promise, use `await toReactNodeAsync(tree)`. It waits for nested async components too. For synchronous trees, `toReactNode(tree)` still returns immediately.

```tsx
import { toReactNodeAsync } from "hono-jsx-to-react";

async function Greeting() {
  return <strong>Hello World!</strong>;
}

const element = await toReactNodeAsync(
  <div>
    <Greeting />
  </div>,
);
```

## Development

Use Node.js 24 LTS and the pnpm version pinned in `package.json`. Run `pnpm install --frozen-lockfile` to install dependencies.

Run `pnpm lint` to check the code. Run `pnpm fmt:check` to check formatting. Run `pnpm fmt` to fix formatting. Change dependency versions in `pnpm-workspace.yaml`. Run `pnpm install` to update the lockfile.

## Releases

Before the first release, allow `main` in the `npm-registry` environment. Set up a `release-approval` environment that allows `main` and requires a reviewer. Update the npm trusted publisher to use `release.yaml` instead of `release.yml`. Make sure that it can stage packages.

Set an unpublished version in `package.json`. Merge the version change to `main`. Run the Release workflow from `main`. After you approve the staged version on npm, approve the `release-approval` job. The workflow then creates the tag and GitHub release. It does not publish to JSR.

## 📄 License

Published under [MIT License](./LICENSE).

<!-- Badges -->

[npm-version-src]: https://img.shields.io/npm/v/hono-jsx-to-react?style=flat&colorA=18181B&colorB=4169E1
[npm-version-href]: https://npmjs.com/package/hono-jsx-to-react
[npm-downloads-src]: https://img.shields.io/npm/dm/hono-jsx-to-react?style=flat&colorA=18181B&colorB=4169E1
[npm-downloads-href]: https://npmjs.com/package/hono-jsx-to-react
[jsr-version-src]: https://jsr.io/badges/@luxass/hono-jsx-to-react?style=flat&labelColor=18181B&logoColor=4169E1
[jsr-version-href]: https://jsr.io/@luxass/hono-jsx-to-react
