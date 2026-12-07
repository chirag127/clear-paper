// Clear Paper audit: axe (WCAG 2.2 AAA tags), 48px targets, text spacing, 320px reflow.
// Usage: node scripts/audit.ts <url | file> [more targets] [--json]
// Exits 1 when any check fails, 2 on bad usage.
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import AxeBuilder from '@axe-core/playwright';
import { chromium, type Page } from '@playwright/test';

export const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag2aaa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];
export const MIN_TARGET = 48;
export const REFLOW_WIDTH = 320;

export interface CheckResult {
  check: 'axe' | 'targets' | 'text-spacing' | 'reflow';
  pass: boolean;
  problems: string[];
}

// axe skips color-contrast-enhanced (7:1) unless the wcag2aaa tag is set.
export async function axeCheck(page: Page): Promise<CheckResult> {
  const r = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
  const problems = r.violations.map(
    v => `${v.id}: ${v.nodes.length} node(s). ${v.help}. First: ${v.nodes[0]?.target.join(' ') ?? '?'}`,
  );
  return { check: 'axe', pass: problems.length === 0, problems };
}

// axe's target-size rule only checks 24px. Clear Paper needs 48px.
// Inline links inside running text are exempt (WCAG 2.5.5 inline exception).
export async function targetCheck(page: Page, min = MIN_TARGET): Promise<CheckResult> {
  const problems = await page.evaluate((min: number) => {
    const sel =
      'a[href], button, input:not([type="hidden"]), select, textarea, summary, [role="button"], [role="link"], [role="checkbox"], [role="radio"], [role="tab"], [role="switch"], [role="menuitem"], [tabindex]:not([tabindex="-1"])';
    const name = (el: Element) =>
      `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''} "${(el.textContent ?? '').trim().slice(0, 40)}"`;
    const out: string[] = [];
    for (const el of document.querySelectorAll<HTMLElement>(sel)) {
      const s = getComputedStyle(el);
      if (s.display === 'none' || s.visibility === 'hidden' || el.getClientRects().length === 0) continue;
      if (el.tagName === 'A' && s.display === 'inline') continue;
      let r = el.getBoundingClientRect();
      if (r.width <= 1 && r.height <= 1) continue; // visually hidden
      if (el instanceof HTMLInputElement && (el.type === 'checkbox' || el.type === 'radio')) {
        // The click area is the whole choice row or the label, whichever is larger.
        const area = el.closest('.choice, label') ?? el.labels?.[0];
        if (area) {
          const a = area.getBoundingClientRect();
          if (a.width * a.height > r.width * r.height) r = a;
        }
      }
      if (r.width < min || r.height < min) out.push(`${name(el)} is ${Math.round(r.width)}x${Math.round(r.height)} px`);
    }
    return out;
  }, min);
  return { check: 'targets', pass: problems.length === 0, problems };
}

// WCAG 1.4.12: apply the text-spacing overrides, then look for clipped text or sideways scroll.
export async function textSpacingCheck(page: Page): Promise<CheckResult> {
  await page.addStyleTag({
    content:
      '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; }',
  });
  const problems = await page.evaluate(() => {
    const out: string[] = [];
    const doc = document.documentElement;
    if (doc.scrollWidth > doc.clientWidth) out.push(`page scrolls sideways by ${doc.scrollWidth - doc.clientWidth} px`);
    for (const el of document.querySelectorAll<HTMLElement>('body *')) {
      if (!(el.textContent ?? '').trim()) continue;
      const s = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      if (r.width <= 1 || r.height <= 1) continue; // visually hidden
      const clipsY = ['hidden', 'clip'].includes(s.overflowY) && el.scrollHeight > el.clientHeight + 1;
      const clipsX = ['hidden', 'clip'].includes(s.overflowX) && el.scrollWidth > el.clientWidth + 1;
      if (clipsY || clipsX)
        out.push(
          `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''} clips its text "${(el.textContent ?? '').trim().slice(0, 40)}"`,
        );
    }
    return out;
  });
  return { check: 'text-spacing', pass: problems.length === 0, problems };
}

// WCAG 1.4.10: 320 CSS px wide equals 1280 px at 400% zoom.
export async function reflowCheck(page: Page): Promise<CheckResult> {
  const problems = await page.evaluate(() => {
    const doc = document.documentElement;
    const out: string[] = [];
    if (doc.scrollWidth > doc.clientWidth) out.push(`page scrolls sideways by ${doc.scrollWidth - doc.clientWidth} px`);
    const scrolls = (el: Element | null): boolean => {
      for (let p = el?.parentElement; p && p !== document.body; p = p.parentElement) {
        if (['auto', 'scroll', 'hidden', 'clip'].includes(getComputedStyle(p).overflowX)) return true;
      }
      return false;
    };
    for (const el of document.querySelectorAll('body *')) {
      const r = el.getBoundingClientRect();
      if (r.width > 1 && r.right > doc.clientWidth + 1 && !scrolls(el)) {
        out.push(`${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''} ends at ${Math.round(r.right)} px`);
        if (out.length > 6) break;
      }
    }
    return out;
  });
  return { check: 'reflow', pass: problems.length === 0, problems };
}

// Runs every check. `load` must (re)load the page; it is called twice.
export async function audit(page: Page, load: () => Promise<unknown>): Promise<CheckResult[]> {
  await page.setViewportSize({ width: 1280, height: 800 });
  await load();
  const results = [await axeCheck(page), await targetCheck(page), await textSpacingCheck(page)];
  await page.setViewportSize({ width: REFLOW_WIDTH, height: 640 });
  await load();
  results.push(await reflowCheck(page));
  return results;
}

export function toUrl(target: string): string {
  if (/^(https?|file):/i.test(target)) return target;
  const file = resolve(target);
  if (!existsSync(file)) throw new Error(`No such file: ${file}`);
  return pathToFileURL(file).href;
}

async function main(argv: string[]): Promise<number> {
  const json = argv.includes('--json');
  const targets = argv.filter(a => !a.startsWith('--'));
  if (targets.length === 0) {
    console.error('Usage: node scripts/audit.ts <url | file> [more targets] [--json]');
    return 2;
  }
  const browser = await chromium.launch();
  const report: { target: string; results: CheckResult[] }[] = [];
  try {
    for (const target of targets) {
      const url = toUrl(target);
      const context = await browser.newContext({ colorScheme: 'light', reducedMotion: 'reduce' });
      const page = await context.newPage();
      report.push({ target, results: await audit(page, () => page.goto(url, { waitUntil: 'load' })) });
      await context.close();
    }
  } finally {
    await browser.close();
  }
  const failed = report.some(r => r.results.some(c => !c.pass));
  if (json) {
    console.log(JSON.stringify({ pass: !failed, report }, null, 2));
  } else {
    for (const { target, results } of report) {
      console.log(target);
      for (const c of results) {
        console.log(`  ${c.pass ? 'PASS' : 'FAIL'} ${c.check}`);
        for (const p of c.problems) console.log(`    - ${p}`);
      }
    }
    console.log(failed ? 'Audit failed.' : 'Audit passed.');
  }
  return failed ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  process.exitCode = await main(process.argv.slice(2));
}
