import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';
import { audit, type CheckResult, toUrl } from '../../scripts/audit.ts';

const fixture = (name: string) => toUrl(fileURLToPath(new URL(`../fixtures/audit/${name}.html`, import.meta.url)));

function failing(results: CheckResult[]): string[] {
  return results.filter(r => !r.pass).map(r => r.check);
}

const CASES: Record<string, string[]> = {
  good: [],
  'low-contrast': ['axe'],
  'small-target': ['targets'],
  'fixed-height': ['text-spacing'],
  wide: ['reflow'],
};

for (const [name, expected] of Object.entries(CASES)) {
  test(`audit of ${name} fails exactly: ${expected.join(', ') || 'nothing'}`, async ({ page }) => {
    const url = fixture(name);
    const results = await audit(page, () => page.goto(url));
    expect(failing(results)).toEqual(expected);
  });
}

test('audit flags a 6:1 pair through color-contrast-enhanced', async ({ page }) => {
  const url = fixture('low-contrast');
  const [axe] = await audit(page, () => page.goto(url));
  expect(axe?.problems.join('\n')).toContain('color-contrast-enhanced');
});

test('the style guide passes the full audit', async ({ page }) => {
  const results = await audit(page, () => page.goto('/style-guide.html'));
  expect(results.flatMap(r => r.problems)).toEqual([]);
});
