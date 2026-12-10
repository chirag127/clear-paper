// Navigation: SiteHeader, MegaMenu, MobileNav, AppSidebar, shadcn Sidebar,
// Breadcrumb, Breadcrumbs, NavigationMenu, Tabs, Pagination, TextSizeControl, SiteFooter.
import {
  AccessibilityIcon,
  BookOpenIcon,
  ChevronDownIcon,
  EyeIcon,
  FileTextIcon,
  PaletteIcon,
  ShapesIcon,
  TypeIcon,
} from 'lucide-react';
import { useState } from 'react';
import { AppSidebar } from '@/components/cp/AppSidebar';
import { Breadcrumbs } from '@/components/cp/Breadcrumbs';
import { MegaMenu } from '@/components/cp/MegaMenu';
import { MobileNav } from '@/components/cp/MobileNav';
import { SiteFooter } from '@/components/cp/SiteFooter';
import { SiteHeader } from '@/components/cp/SiteHeader';
import { TextSizeControl } from '@/components/cp/TextSizeControl';
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from '@/components/ui/navigation-menu';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarSeparator,
} from '@/components/ui/sidebar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { type Crumb, knowledgeTree, type NavNode, siteNav, templateNav } from '@/data/nav';
import { knowledgeHref } from './gallery-sections';
import { DemoRow, ExampleGrid, GalleryExample, HoverHint } from './GalleryExample';

const sampleMegaItem: NavNode = {
  label: 'Templates',
  href: '/templates',
  icon: 'LayoutTemplate',
  children: templateNav,
};

// First two categories of knowledgeTree (already 4 levels deep).
const sampleSidebarTree: NavNode[] = knowledgeTree.slice(0, 2);

const shortCrumbs: Crumb[] = [
  { label: 'Home', href: '/' },
  { label: 'Gallery', href: '/gallery' },
];

const deepCrumbs: Crumb[] = [
  { label: 'Home', href: '/' },
  { label: 'Knowledge', href: '/knowledge' },
  { label: 'Accessibility', href: knowledgeHref('Accessibility') },
  { label: 'Perception', href: knowledgeHref('Perception') },
  { label: 'Contrast', href: knowledgeHref('Contrast') },
  { label: 'Text contrast', href: knowledgeHref('Text contrast') },
];

const siteHeaderCode = `
<SiteHeader client:load nav={siteNav} currentPath="/gallery" />
`;

const megaMenuCode = `
// Top categories open after 150ms hover, click the chevron to pin,
// Enter or ArrowDown opens, Esc closes, clicking the label opens the page.
<ul className="flex items-center gap-1">
  <MegaMenu item={templatesNavItem} currentPath="/templates/dashboard" />
</ul>
`;

const mobileNavCode = `
// Shown below 64rem in SiteHeader; className="block" previews it on desktop too.
<MobileNav nav={siteNav} currentPath="/gallery" className="block lg:block" />
`;

const appSidebarCode = `
<AppSidebar
  tree={knowledgeTree}
  currentPath="/knowledge/accessibility/perception/contrast/text-contrast"
  label="Knowledge topics"
/>
`;

const sidebarCode = `
<SidebarProvider className="min-h-0">
  <Sidebar collapsible="none" className="w-64 rounded-lg border border-sidebar-border">
    <SidebarHeader>Documentation</SidebarHeader>
    <SidebarContent>
      <SidebarGroup>
        <SidebarGroupLabel>Foundations</SidebarGroupLabel>
        <SidebarGroupContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton isActive asChild><a href="/docs/theme/colors/">Colors</a></SidebarMenuButton>
              <SidebarMenuBadge>24</SidebarMenuBadge>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
    </SidebarContent>
  </Sidebar>
</SidebarProvider>
`;

const breadcrumbCode = `
<Breadcrumb aria-label="Sample breadcrumb">
  <BreadcrumbList>
    <BreadcrumbItem><BreadcrumbLink href="/">Home</BreadcrumbLink></BreadcrumbItem>
    <BreadcrumbSeparator />
    <BreadcrumbItem><BreadcrumbEllipsis /></BreadcrumbItem>
    <BreadcrumbSeparator />
    <BreadcrumbItem><BreadcrumbPage>Text contrast</BreadcrumbPage></BreadcrumbItem>
  </BreadcrumbList>
</Breadcrumb>
`;

const breadcrumbsCode = `
// Trails of 5 or more levels fold the middle items into a native <details> on small screens.
<Breadcrumbs items={deepCrumbs} />
`;

const navMenuCode = `
<NavigationMenu aria-label="Documentation sections">
  <NavigationMenuList>
    <NavigationMenuItem>
      <NavigationMenuTrigger>Guides</NavigationMenuTrigger>
      <NavigationMenuContent>
        <NavigationMenuLink href="/docs/getting-started/install/">Install</NavigationMenuLink>
      </NavigationMenuContent>
    </NavigationMenuItem>
  </NavigationMenuList>
</NavigationMenu>
`;

const tabsCode = `
<Tabs defaultValue="tokens">
  <TabsList>
    <TabsTrigger value="tokens">Tokens</TabsTrigger>
    <TabsTrigger value="contrast">Contrast</TabsTrigger>
    <TabsTrigger value="locked" disabled>Dark mode</TabsTrigger>
  </TabsList>
  <TabsContent value="tokens">...</TabsContent>
</Tabs>
`;

const paginationCode = `
<Pagination aria-label="Audit pages">
  <PaginationContent>
    <PaginationItem><PaginationPrevious href="#page-1" /></PaginationItem>
    <PaginationItem><PaginationLink href="#page-1">1</PaginationLink></PaginationItem>
    <PaginationItem><PaginationLink href="#page-2" isActive>2</PaginationLink></PaginationItem>
    <PaginationItem><PaginationEllipsis /></PaginationItem>
    <PaginationItem><PaginationNext href="#page-3" /></PaginationItem>
  </PaginationContent>
</Pagination>
`;

const textSizeCode = `
// Persists in localStorage key "cp-text-size". Applied before first paint by /cp-init.js.
<TextSizeControl variant="menu" />
<TextSizeControl variant="inline" />
`;

const siteFooterCode = `
<SiteFooter />
`;

export default function NavigationSection() {
  const [headerPreviewOpen, setHeaderPreviewOpen] = useState(false);
  const [footerPreviewOpen, setFooterPreviewOpen] = useState(false);
  const [page, setPage] = useState(2);

  return (
    <ExampleGrid>
      <GalleryExample
        id="ex-site-header"
        title="SiteHeader"
        description="The live header at the top of this page. Sticky only at min-width 64rem; scrolls away on smaller screens and at high zoom. Open the framed preview below to test a second instance."
        states={['Sticky >= 64rem', 'Mega menu', 'Search', 'Text size', 'Mobile sheet']}
        code={siteHeaderCode}
      >
        <p className="text-sm text-muted-foreground">
          The header combines the brand link, top-level links, MegaMenu items, the CommandPalette trigger,
          TextSizeControl and MobileNav.
        </p>
        <Collapsible open={headerPreviewOpen} onOpenChange={setHeaderPreviewOpen}>
          <CollapsibleTrigger asChild>
            <Button type="button" variant="outline" size="sm" className="group">
              <EyeIcon aria-hidden="true" />
              {headerPreviewOpen ? 'Hide live SiteHeader preview' : 'Show live SiteHeader preview'}
              <ChevronDownIcon
                aria-hidden="true"
                className="group-data-[state=open]:rotate-180 motion-safe:transition-transform"
              />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="pt-3">
            <div className="min-h-64 rounded-lg border border-border bg-background">
              <SiteHeader nav={siteNav} currentPath="/gallery" />
              <p className="p-4 text-sm text-muted-foreground">
                Hover Templates or Knowledge, or click its chevron, to test the mega menu inside this box.
              </p>
            </div>
          </CollapsibleContent>
        </Collapsible>
      </GalleryExample>

      <GalleryExample
        id="ex-mega-menu"
        title="MegaMenu"
        description="Hover opens after 150 ms, clicking the chevron pins it, Enter or ArrowDown opens it, Esc closes it, and clicking the label navigates to the category page."
        states={['Hover 150ms', 'Pinned', 'Keyboard', 'Active path']}
        code={megaMenuCode}
      >
        <div className="relative min-h-20 rounded-lg border border-border bg-background p-3">
          <ul className="flex flex-wrap items-center gap-2">
            <MegaMenu item={sampleMegaItem} currentPath="/templates/dashboard" />
          </ul>
          <p className="mt-2 text-sm text-muted-foreground">
            The panel opens below this bar and stays open while the pointer is inside.
          </p>
        </div>
        <HoverHint>
          hover over Templates for 150 ms, or press the chevron button to pin the menu open.
        </HoverHint>
      </GalleryExample>

      <GalleryExample
        id="ex-mobile-nav"
        title="MobileNav"
        description="Full-width Sheet shown below 64rem with the same navigation tree, search button and inline text size control."
        states={['Full-width sheet', 'Nested tree', 'Text size']}
        code={mobileNavCode}
      >
        <DemoRow label="Open the mobile sheet (shown on desktop here for testing)">
          <MobileNav nav={siteNav} currentPath="/gallery" className="block lg:block" />
          <span className="text-sm text-muted-foreground">
            Opens the full-width navigation sheet with all {siteNav.length} top sections.
          </span>
        </DemoRow>
      </GalleryExample>

      <GalleryExample
        id="ex-app-sidebar"
        title="AppSidebar"
        description="Collapsible multi-level sidebar (4 levels deep here) with live filter, arrow-key navigation and an icon rail mode. The page sidebar on the left uses the same component."
        states={['4 levels deep', 'Filterable', 'Collapsible to icon rail', 'Active trail']}
        code={appSidebarCode}
      >
        <div className="max-w-xs overflow-x-auto">
          <AppSidebar
            tree={sampleSidebarTree}
            currentPath={knowledgeHref('Text contrast')}
            label="Sample knowledge tree"
          />
        </div>
        <HoverHint>
          use Up, Down, Left and Right arrows inside the tree, or click the collapse button to fold to the
          icon rail.
        </HoverHint>
      </GalleryExample>

      <GalleryExample
        id="ex-sidebar"
        title="Sidebar"
        description="The shadcn Sidebar primitive styled with Clear Paper sidebar tokens, including nested items, badges and loading skeletons."
        states={['Active item', 'Badge', 'Submenu', 'Loading skeleton']}
        code={sidebarCode}
      >
        <SidebarProvider className="min-h-0">
          <div className="flex w-full flex-col gap-4 sm:flex-row">
            <Sidebar collapsible="none" className="w-full rounded-lg border border-sidebar-border sm:w-64">
              <SidebarHeader className="border-b border-sidebar-border px-3 py-2.5 text-sm font-semibold">
                Theme docs
              </SidebarHeader>
              <SidebarContent>
                <SidebarGroup>
                  <SidebarGroupLabel className="text-muted-foreground">Foundations</SidebarGroupLabel>
                  <SidebarGroupContent>
                    <SidebarMenu>
                      <SidebarMenuItem>
                        <SidebarMenuButton isActive asChild>
                          <a href="/docs/theme/colors/">
                            <PaletteIcon aria-hidden="true" />
                            <span>Colors</span>
                          </a>
                        </SidebarMenuButton>
                        <SidebarMenuBadge>24</SidebarMenuBadge>
                        <SidebarMenuSub>
                          <SidebarMenuSubItem>
                            <SidebarMenuSubButton href={knowledgeHref('Canvas')}>Canvas</SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                          <SidebarMenuSubItem>
                            <SidebarMenuSubButton href={knowledgeHref('Link colors')} isActive>
                              Link colors
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        </SidebarMenuSub>
                      </SidebarMenuItem>
                      <SidebarMenuItem>
                        <SidebarMenuButton asChild>
                          <a href={knowledgeHref('Atkinson Hyperlegible')}>
                            <TypeIcon aria-hidden="true" />
                            <span>Typography</span>
                          </a>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                      <SidebarMenuItem>
                        <SidebarMenuButton disabled>
                          <AccessibilityIcon aria-hidden="true" />
                          <span>Contrast audit (locked)</span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    </SidebarMenu>
                  </SidebarGroupContent>
                </SidebarGroup>
                <SidebarSeparator />
                <SidebarGroup>
                  <SidebarGroupLabel className="text-muted-foreground">Loading state</SidebarGroupLabel>
                  <SidebarGroupContent>
                    <SidebarMenu>
                      <SidebarMenuItem>
                        <SidebarMenuSkeleton showIcon />
                      </SidebarMenuItem>
                      <SidebarMenuItem>
                        <SidebarMenuSkeleton showIcon />
                      </SidebarMenuItem>
                    </SidebarMenu>
                  </SidebarGroupContent>
                </SidebarGroup>
              </SidebarContent>
              <SidebarFooter className="border-t border-sidebar-border px-3 py-2 text-xs text-muted-foreground">
                Clear Paper theme
              </SidebarFooter>
            </Sidebar>
            <div className="flex-1 rounded-lg border border-border bg-background p-4 text-sm">
              <p className="font-semibold">Content pane</p>
              <p className="mt-1 text-muted-foreground">
                The sidebar uses --sidebar (#F1EBDD), --sidebar-accent (#E9E1D0) and --sidebar-ring (#1F45A8).
              </p>
            </div>
          </div>
        </SidebarProvider>
      </GalleryExample>

      <GalleryExample
        id="ex-breadcrumb"
        title="Breadcrumb"
        description="The shadcn Breadcrumb primitive with links, a separator, an ellipsis and the current page."
        states={['Links', 'Ellipsis', 'Current page']}
        code={breadcrumbCode}
      >
        <Breadcrumb aria-label="Sample breadcrumb">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/" className="text-link hover:text-link-hover">
                Home
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbEllipsis />
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href={knowledgeHref('Contrast')} className="text-link hover:text-link-hover">
                Contrast
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Text contrast</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </GalleryExample>

      <GalleryExample
        id="ex-breadcrumbs"
        title="Breadcrumbs"
        description="Wraps Breadcrumb and collapses trails of 5 or more levels into a native disclosure on small screens."
        states={['Short trail', '6-level trail (collapses on phone)']}
        code={breadcrumbsCode}
      >
        <DemoRow label="Short trail (2 levels)">
          <Breadcrumbs items={shortCrumbs} />
        </DemoRow>
        <DemoRow label="Deep trail (6 levels)">
          <Breadcrumbs items={deepCrumbs} />
        </DemoRow>
      </GalleryExample>

      <GalleryExample
        id="ex-navigation-menu"
        title="Navigation menu"
        description="Horizontal links with rich dropdown panels and keyboard arrow navigation."
        states={['Dropdown panel', 'Direct link']}
        code={navMenuCode}
      >
        <div className="min-h-14">
          <NavigationMenu aria-label="Documentation sections" viewport={false}>
            <NavigationMenuList>
              <NavigationMenuItem>
                <NavigationMenuTrigger>Guides</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul className="grid w-64 gap-1 p-2">
                    <li>
                      <NavigationMenuLink href="/docs/getting-started/install/">
                        <BookOpenIcon aria-hidden="true" />
                        <span>Install Clear Paper</span>
                      </NavigationMenuLink>
                    </li>
                    <li>
                      <NavigationMenuLink href="/docs/theme/colors/">
                        <PaletteIcon aria-hidden="true" />
                        <span>Palette and contrast</span>
                      </NavigationMenuLink>
                    </li>
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuLink href="/templates" className={navigationMenuTriggerStyle()}>
                  <ShapesIcon aria-hidden="true" />
                  Templates
                </NavigationMenuLink>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuLink href="/docs/" className={navigationMenuTriggerStyle()}>
                  <FileTextIcon aria-hidden="true" />
                  Docs
                </NavigationMenuLink>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>
        </div>
      </GalleryExample>

      <GalleryExample
        id="ex-tabs"
        title="Tabs"
        description="Default pill list and underlined line variant, with a disabled tab."
        states={['Default list', 'Line variant', 'Disabled tab']}
        code={tabsCode}
      >
        <Tabs defaultValue="tokens">
          <TabsList>
            <TabsTrigger value="tokens" className="text-muted-foreground">
              Tokens
            </TabsTrigger>
            <TabsTrigger value="contrast" className="text-muted-foreground">
              Contrast
            </TabsTrigger>
            <TabsTrigger value="dark" disabled className="text-muted-foreground">
              Dark mode (not used)
            </TabsTrigger>
          </TabsList>
          <TabsContent value="tokens" className="rounded-lg border border-border bg-background p-3">
            All colours live in <code className="font-mono">tokens/tokens.json</code> and compile into{' '}
            <code className="font-mono">web/shadcn-theme.css</code>.
          </TabsContent>
          <TabsContent value="contrast" className="rounded-lg border border-border bg-background p-3">
            Text keeps 4.5:1 or better. Control borders, icons and focus rings keep 3:1 or better.
          </TabsContent>
        </Tabs>

        <Tabs defaultValue="overview">
          <TabsList variant="line">
            <TabsTrigger value="overview" className="text-muted-foreground">
              Overview
            </TabsTrigger>
            <TabsTrigger value="usage" className="text-muted-foreground">
              Usage
            </TabsTrigger>
          </TabsList>
          <TabsContent value="overview" className="pt-2 text-sm text-muted-foreground">
            The line variant sits flush on a card or section header.
          </TabsContent>
          <TabsContent value="usage" className="pt-2 text-sm text-muted-foreground">
            Use ArrowLeft and ArrowRight to move between tabs.
          </TabsContent>
        </Tabs>
      </GalleryExample>

      <GalleryExample
        id="ex-pagination"
        title="Pagination"
        description="Page numbers with previous, next, active state and ellipsis."
        states={['Active page', 'Ellipsis', 'Interactive']}
        code={paginationCode}
      >
        <Pagination aria-label="Sample audit results pages">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#ex-pagination"
                onClick={(event) => {
                  event.preventDefault();
                  setPage((current) => Math.max(1, current - 1));
                }}
              />
            </PaginationItem>
            {[1, 2, 3].map((num) => (
              <PaginationItem key={num}>
                <PaginationLink
                  href="#ex-pagination"
                  isActive={page === num}
                  onClick={(event) => {
                    event.preventDefault();
                    setPage(num);
                  }}
                >
                  {num}
                </PaginationLink>
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationEllipsis />
            </PaginationItem>
            <PaginationItem>
              <PaginationLink
                href="#ex-pagination"
                isActive={page === 8}
                onClick={(event) => {
                  event.preventDefault();
                  setPage(8);
                }}
              >
                8
              </PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationNext
                href="#ex-pagination"
                onClick={(event) => {
                  event.preventDefault();
                  setPage((current) => Math.min(8, current + 1));
                }}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
        <p className="text-center text-sm text-muted-foreground" aria-live="polite">
          Showing page {page} of 8.
        </p>
      </GalleryExample>

      <GalleryExample
        id="ex-text-size-control"
        title="TextSizeControl"
        description="Changes the root html font size between 100% and 150% and saves it in localStorage under cp-text-size. Both variants stay in sync with the header."
        states={['Menu variant', 'Inline variant', 'Live page update']}
        code={textSizeCode}
      >
        <DemoRow label="Menu (used in SiteHeader)">
          <TextSizeControl variant="menu" />
        </DemoRow>
        <DemoRow label="Inline (used in MobileNav and Settings)">
          <TextSizeControl variant="inline" />
        </DemoRow>
      </GalleryExample>

      <GalleryExample
        id="ex-site-footer"
        title="SiteFooter"
        description="Four-column footer linking every main section of the showcase. Live at the bottom of this page, and previewable below."
        states={['Four columns', 'External link cues']}
        code={siteFooterCode}
      >
        <Collapsible open={footerPreviewOpen} onOpenChange={setFooterPreviewOpen}>
          <CollapsibleTrigger asChild>
            <Button type="button" variant="outline" size="sm" className="group">
              <EyeIcon aria-hidden="true" />
              {footerPreviewOpen ? 'Hide live SiteFooter preview' : 'Show live SiteFooter preview'}
              <ChevronDownIcon
                aria-hidden="true"
                className="group-data-[state=open]:rotate-180 motion-safe:transition-transform"
              />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="pt-3">
            <div className="overflow-hidden rounded-lg border border-border">
              <SiteFooter />
            </div>
          </CollapsibleContent>
        </Collapsible>
      </GalleryExample>
    </ExampleGrid>
  );
}
