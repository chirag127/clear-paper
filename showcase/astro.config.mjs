// @ts-check
import { readFileSync } from 'node:fs';
import react from '@astrojs/react';
import starlight from '@astrojs/starlight';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import starlightBlog from 'starlight-blog';

const rawCodeTheme = JSON.parse(
  readFileSync(new URL('../vscode-extension/themes/clear-paper-color-theme.json', import.meta.url), 'utf8'),
);

// Expressive Code accepts "light" or "dark"; map VS Code's "hc-light" to "light".
const clearPaperCodeTheme = {
  ...rawCodeTheme,
  name: 'clear-paper',
  type: /** @type {'light'} */ ('light'),
};

// Starlight makes wide Markdown tables scroll sideways on small screens.
// A scroll region must be reachable by keyboard (axe scrollable-region-focusable),
// so every Markdown table gets tabindex="0".
function rehypeFocusableTables() {
  /** @param {any} node */
  const walk = (node) => {
    if (node.type === 'element' && node.tagName === 'table') {
      node.properties = { ...node.properties, tabIndex: 0 };
    }
    for (const child of node.children ?? []) walk(child);
  };
  return walk;
}

// One Astro project serves everything.
// - src/pages holds the showcase routes (/, /gallery, /templates/*, /knowledge/*, /app).
// - Starlight serves src/content/docs/docs/** at /docs/.
// - starlight-blog serves src/content/docs/blog/** at /blog/.
// There is no src/content/docs/index.* file, so src/pages/index.astro owns "/".
export default defineConfig({
  site: 'https://chirag127.github.io',
  trailingSlash: 'ignore',
  markdown: {
    rehypePlugins: [rehypeFocusableTables],
  },
  integrations: [
    react(),
    starlight({
      title: 'Clear Paper',
      description:
        'Docs and blog for Clear Paper, a light theme for shadcn/ui, Astro Starlight and Basecoat.',
      favicon: '/favicon.svg',
      customCss: [
        '@fontsource-variable/atkinson-hyperlegible-next',
        '@fontsource-variable/atkinson-hyperlegible-mono',
        '../web/starlight-theme.css',
      ],
      expressiveCode: {
        themes: [clearPaperCodeTheme],
        useStarlightDarkModeSwitch: false,
        useStarlightUiThemeColors: false,
        // Wrap long lines so code never scrolls sideways at phone width or high zoom.
        defaultProps: { wrap: true },
        styleOverrides: {
          borderRadius: '0.5rem',
          borderColor: 'var(--sl-color-gray-5)',
          codeBackground: 'var(--sl-color-gray-7)',
          frames: {
            editorBackground: 'var(--sl-color-gray-7)',
            terminalBackground: 'var(--sl-color-gray-7)',
            editorActiveTabBackground: 'var(--sl-color-gray-7)',
            editorActiveTabForeground: 'var(--sl-color-text)',
            editorActiveTabIndicatorTopColor: 'var(--sl-color-accent)',
            editorTabBarBackground: 'var(--sl-color-gray-6)',
            editorTabBarBorderBottomColor: 'var(--sl-color-gray-5)',
            terminalTitlebarBackground: 'var(--sl-color-gray-6)',
            terminalTitlebarForeground: 'var(--sl-color-text)',
            terminalTitlebarBorderBottomColor: 'var(--sl-color-gray-5)',
            terminalTitlebarDotsForeground: 'var(--sl-color-gray-4)',
            terminalTitlebarDotsOpacity: '0.85',
            inlineButtonForeground: 'var(--sl-color-text)',
            inlineButtonBackground: 'var(--sl-color-gray-6)',
            inlineButtonBorder: 'var(--sl-color-gray-4)',
            frameBoxShadowCssValue: 'none',
          },
        },
      },
      // Same text-size init as the showcase pages.
      head: [{ tag: 'script', attrs: { src: '/cp-init.js' } }],
      components: {
        // Light only: always set data-theme="light" and drop the theme picker.
        ThemeProvider: './src/components/starlight/ThemeProvider.astro',
        ThemeSelect: './src/components/starlight/ThemeSelect.astro',
      },
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/chirag127/clear-paper' }],
      sidebar: [
        { label: 'Getting started', link: '/docs/' },
        {
          label: 'Installation',
          items: [{ autogenerate: { directory: 'docs/getting-started' } }],
        },
        {
          label: 'Theme & accessibility',
          items: [{ autogenerate: { directory: 'docs/theme' } }],
        },
      ],
      plugins: [
        starlightBlog({
          prefix: 'blog',
          title: 'Clear Paper blog',
          // Our ThemeSelect override renders the blog link itself.
          navigation: 'none',
          recentPostCount: 5,
          metrics: {
            readingTime: true,
            words: 'rounded',
          },
          authors: {
            team: {
              name: 'Clear Paper team',
              title: 'Maintainers',
              url: 'https://github.com/chirag127/clear-paper',
            },
            ananya: {
              name: 'Ananya Rao',
              title: 'Design systems engineer',
              url: 'https://github.com/chirag127/clear-paper',
            },
            marcus: {
              name: 'Marcus Lind',
              title: 'Accessibility specialist',
              url: 'https://github.com/chirag127/clear-paper',
            },
            priya: {
              name: 'Priya Nair',
              title: 'Frontend engineer',
              url: 'https://github.com/chirag127/clear-paper',
            },
          },
        }),
      ],
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    server: {
      // The theme files live in ../web (shared with the rest of the repo).
      fs: { allow: ['..'] },
    },
  },
});
