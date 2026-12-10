# Clear Paper showcase

Astro 7 site that shows the Clear Paper light theme across shadcn/ui, Astro Starlight and starlight-blog.

## Stack

- Astro 7 with `@astrojs/react`, `@astrojs/starlight`, `starlight-blog`, and `@tailwindcss/vite` (Tailwind CSS 4).
- React 19 with all shadcn/ui components under `src/components/ui` (Radix base, without Recharts).
- ECharts 6 for charts, TanStack Table and TanStack Virtual for data grids, and Lucide icons.
- Atkinson Hyperlegible Next and Atkinson Hyperlegible Mono loaded from `@fontsource-variable/*`.

## Routing

One Astro project serves every route:

- `src/pages/` serves `/`, `/gallery`, `/templates/*`, `/knowledge`, `/knowledge/[...slug]` (140 nodes from `src/data/nav.ts`), and `/app`.
- Starlight serves `src/content/docs/docs/**` at `/docs/`.
- `starlight-blog` serves `src/content/docs/blog/**` at `/blog/`.

## Theme files

- `src/styles/globals.css` imports Tailwind CSS 4, the font packages, and `../../../web/shadcn-theme.css`.
- Starlight loads `../web/starlight-theme.css` through `customCss` in `astro.config.mjs`.
- `public/cp-init.js` runs before first paint to apply the saved `cp-text-size` value (`100` to `150` percent).

## Commands

| Job | Command |
| --- | --- |
| Dev server | `npm run dev` |
| Build | `npm run build` |
| Preview build | `npm run preview` |
| Type check | `npm run check` |
| Lint | `npm run lint` |
| Accessibility tests | `npm run test:a11y` |
