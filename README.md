# Umi UI

**English** · [简体中文](README.zh-CN.md)

Umi UI is a React component library built with Radix UI and Tailwind CSS v4 and maintained by Umbrae Lab. Its name comes from *umi* (うみ), the Japanese word for “sea” (海).

## Local development

Use Node.js 24 and pnpm 11.29.0. Run these commands from the repository root.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the [Umi UI docs](http://localhost:7222/). The site uses hash-based routing, and Vite loads the component source files from the workspace.

## Adding a component

Create the component in [components](packages/ui/src/components) and an interactive example with the same filename in [examples](apps/site/src/examples). Register the component in exactly one place, either the [component catalog](apps/site/src/catalog.ts) or the [design guidelines](apps/site/src/design.ts). The docs site automatically displays the source code for both the component and its example.

## Checks and build

```sh
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm preview
```

## License

Umi UI is licensed under the [MIT License](LICENSE). Code adapted from shadcn/ui retains its [original license notice](packages/ui/LICENSE.shadcn.md).
