// Every showcase route, used by the a11y tests and the gallery index.
import { flattenTree, knowledgeTree } from './nav';

export interface RouteInfo {
  path: string;
  title: string;
}

export const pageRoutes: RouteInfo[] = [
  { path: '/', title: 'Home' },
  { path: '/gallery', title: 'Component gallery' },
  { path: '/templates', title: 'Templates' },
  { path: '/templates/landing', title: 'Landing page' },
  { path: '/templates/dashboard', title: 'Dashboard' },
  { path: '/templates/blog', title: 'Blog index' },
  { path: '/templates/article', title: 'Article' },
  { path: '/templates/pricing', title: 'Pricing' },
  { path: '/templates/settings', title: 'Settings' },
  { path: '/templates/tools', title: 'Tools' },
  { path: '/templates/calculator', title: 'Calculator' },
  { path: '/templates/auth', title: 'Sign in' },
  { path: '/templates/error', title: 'Error page' },
  { path: '/templates/docs-layout', title: 'Docs layout' },
  { path: '/knowledge', title: 'Knowledge' },
  { path: '/app', title: 'App demo' },
];

export const knowledgeRoutes: RouteInfo[] = flattenTree(knowledgeTree).map(({ node }) => ({
  path: node.href,
  title: node.label,
}));

export const starlightRoutes: RouteInfo[] = [
  { path: '/docs/', title: 'Docs overview' },
  { path: '/docs/getting-started/install/', title: 'Install' },
  { path: '/docs/theme/colors/', title: 'Colors' },
  { path: '/blog/', title: 'Blog' },
  { path: '/blog/introducing-clear-paper-on-shadcn/', title: 'Blog post' },
];

export const allRoutes: RouteInfo[] = [...pageRoutes, ...knowledgeRoutes, ...starlightRoutes];
