// Site footer for the Clear Paper showcase: link columns built from the
// shared nav data, project links and licence notes. It has no client state,
// so BaseLayout renders it as static HTML.
import { BookOpen, ExternalLink, FileText, LayoutTemplate, Shapes } from 'lucide-react';
import type { ComponentType, SVGProps } from 'react';
import { Separator } from '@/components/ui/separator';
import { knowledgeTree, templateNav } from '@/data/nav';

const REPO = 'https://github.com/chirag127/clear-paper';

interface FooterLink {
  label: string;
  href: string;
  external?: boolean;
}

interface FooterColumn {
  id: string;
  title: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  links: FooterLink[];
}

const columns: FooterColumn[] = [
  {
    id: 'explore',
    title: 'Explore',
    icon: Shapes,
    links: [
      { label: 'Home', href: '/' },
      { label: 'Component gallery', href: '/gallery' },
      { label: 'App demo', href: '/app' },
      { label: 'All templates', href: '/templates' },
      { label: 'Knowledge base', href: '/knowledge' },
    ],
  },
  {
    id: 'templates',
    title: 'Templates',
    icon: LayoutTemplate,
    links: templateNav.flatMap((group) => group.children ?? []).map(({ label, href }) => ({ label, href })),
  },
  {
    id: 'knowledge',
    title: 'Knowledge',
    icon: BookOpen,
    links: knowledgeTree.map(({ label, href }) => ({ label, href })),
  },
  {
    id: 'docs',
    title: 'Docs and blog',
    icon: FileText,
    links: [
      { label: 'Docs overview', href: '/docs/' },
      { label: 'Install', href: '/docs/getting-started/install/' },
      { label: 'Colors', href: '/docs/theme/colors/' },
      { label: 'Blog', href: '/blog/' },
      { label: 'Introducing Clear Paper on shadcn', href: '/blog/introducing-clear-paper-on-shadcn/' },
    ],
  },
  {
    id: 'project',
    title: 'Project',
    icon: ExternalLink,
    links: [
      { label: 'Source on GitHub', href: REPO, external: true },
      { label: 'Report an issue', href: `${REPO}/issues`, external: true },
      { label: 'Changelog', href: `${REPO}/blob/main/CHANGELOG.md`, external: true },
      { label: 'Contributing guide', href: `${REPO}/blob/main/CONTRIBUTING.md`, external: true },
      { label: 'MIT licence', href: `${REPO}/blob/main/LICENSE`, external: true },
    ],
  },
];

const credits: FooterLink[] = [
  { label: 'shadcn/ui', href: 'https://ui.shadcn.com', external: true },
  { label: 'Astro', href: 'https://astro.build', external: true },
  { label: 'Starlight', href: 'https://starlight.astro.build', external: true },
  { label: 'Atkinson Hyperlegible', href: 'https://www.brailleinstitute.org/freefont/', external: true },
];

function FooterAnchor({ link }: { link: FooterLink }) {
  if (!link.external) return <a href={link.href}>{link.label}</a>;
  return (
    <a href={link.href} rel="noopener noreferrer" className="inline-flex items-center gap-1">
      {link.label}
      <ExternalLink aria-hidden="true" className="size-3.5 shrink-0" />
      <span className="sr-only">(external site)</span>
    </a>
  );
}

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-12 border-t border-border bg-secondary text-secondary-foreground">
      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_repeat(5,minmax(0,1fr))]">
          <div className="max-w-sm">
            <p className="text-lg font-semibold">
              <a href="/" className="text-foreground">
                Clear Paper
              </a>
            </p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              A light, low-glare theme for shadcn/ui, Astro Starlight and Basecoat. Readable type, visible
              focus and text sizes up to 150%.
            </p>
            <p className="mt-3 text-sm text-muted-foreground">
              Press{' '}
              <kbd className="rounded-sm border border-input bg-background px-1.5 py-0.5 font-mono text-xs text-foreground">
                Ctrl
              </kbd>{' '}
              +{' '}
              <kbd className="rounded-sm border border-input bg-background px-1.5 py-0.5 font-mono text-xs text-foreground">
                K
              </kbd>{' '}
              to search every page.
            </p>
          </div>

          {columns.map((column) => {
            const Icon = column.icon;
            const headingId = `footer-${column.id}`;
            return (
              <nav key={column.id} aria-labelledby={headingId}>
                <h2 id={headingId} className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <Icon aria-hidden="true" className="size-4 shrink-0" />
                  {column.title}
                </h2>
                <ul className="mt-3 space-y-2 text-sm">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <FooterAnchor link={link} />
                    </li>
                  ))}
                </ul>
              </nav>
            );
          })}
        </div>

        <Separator className="my-8" />

        <div className="flex flex-col gap-3 text-sm text-muted-foreground md:flex-row md:items-start md:justify-between">
          <p>
            Copyright {year} the Clear Paper contributors. Code under the{' '}
            <FooterAnchor
              link={{ label: 'MIT licence', href: `${REPO}/blob/main/LICENSE`, external: true }}
            />
            . Fonts under the SIL Open Font License.
          </p>
          <p>
            Built with{' '}
            {credits.map((credit, index) => (
              <span key={credit.href}>
                <FooterAnchor link={credit} />
                {index < credits.length - 2 ? ', ' : index === credits.length - 2 ? ' and ' : '.'}
              </span>
            ))}
          </p>
        </div>
      </div>
    </footer>
  );
}

export default SiteFooter;
