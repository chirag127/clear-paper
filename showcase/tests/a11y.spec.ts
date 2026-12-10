import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { allRoutes } from '../src/data/routes.ts';

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'];

for (const route of allRoutes) {
  test(`axe: ${route.path}`, async ({ page }) => {
    const response = await page.goto(route.path);
    expect(response?.status(), `${route.path} should load`).toBeLessThan(400);

    const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
    const summary = results.violations.map(
      (violation) =>
        `${violation.id} (${violation.impact}): ${violation.nodes.map((node) => node.target.join(' ')).join(', ')}`,
    );
    expect(summary, `axe violations on ${route.path}`).toEqual([]);
  });
}
