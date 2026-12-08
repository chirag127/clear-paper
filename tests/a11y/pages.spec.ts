import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// Every HTML page in web/ is listed here. Add new pages to this list.
const PAGES = ['/style-guide.html'];

for (const path of PAGES) {
  test.describe(path, () => {
    test('axe finds no WCAG A, AA or AAA issues', async ({ page }) => {
      await page.goto(path);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag2aaa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(results.violations.map(v => `${v.id}: ${v.nodes.length} node(s)`)).toEqual([]);
    });

    test('form errors also pass axe', async ({ page }) => {
      await page.goto(path);
      const submit = page.getByRole('button', { name: 'Send message' });
      test.skip((await submit.count()) === 0, 'page has no demo form');
      await submit.click();
      await expect(page.locator('#error-summary')).toBeVisible();
      await expect(page.locator('#email-err')).toBeVisible();
      await expect(page.locator('#email')).toHaveAttribute('aria-invalid', 'true');
      await expect(page.locator('#error-summary')).toBeFocused();
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag2aaa']).analyze();
      expect(results.violations.map(v => v.id)).toEqual([]);
    });

    // WCAG 2.2 SC 1.4.8 (AAA): no more than 80 characters per line of body text.
    test('body paragraphs stay at 80 characters per line or fewer', async ({ page }) => {
      await page.setViewportSize({ width: 1600, height: 900 });
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const longest = await page.evaluate(() => {
        let max = 0;
        for (const p of document.querySelectorAll('main p')) {
          const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
          const lines: string[] = [];
          let top: number | null = null, cur = '';
          for (let n = walker.nextNode(); n; n = walker.nextNode()) {
            const s = n.textContent ?? '';
            for (let i = 0; i < s.length; i++) {
              const r = document.createRange();
              r.setStart(n, i);
              r.setEnd(n, i + 1);
              const rect = r.getClientRects()[0];
              if (rect && (top === null || Math.abs(rect.top - top) > 5)) {
                if (cur) lines.push(cur);
                cur = '';
                top = rect.top;
              }
              cur += s[i];
            }
          }
          for (const l of lines) max = Math.max(max, l.trim().length);
        }
        return max;
      });
      expect(longest).toBeLessThanOrEqual(80);
    });

    test('reflows at 400% zoom (320 CSS px) with no sideways scroll', async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 640 });
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });

    test('reflows at 200% text size', async ({ page }) => {
      await page.setViewportSize({ width: 640, height: 800 });
      await page.goto(path);
      await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });

    test('every focusable element shows a focus ring', async ({ page }) => {
      await page.goto(path);
      // A radio group is one tab stop, so walk real tab stops until focus leaves the page.
      let stops = 0;
      for (let i = 0; i < 200; i++) {
        await page.keyboard.press('Tab');
        const ring = await page.evaluate(() => {
          const el = document.activeElement as HTMLElement | null;
          if (!el || el === document.body) return null;
          const s = getComputedStyle(el);
          return { tag: el.tagName, outline: s.outlineStyle, width: parseFloat(s.outlineWidth) };
        });
        if (ring === null) break;
        stops++;
        expect(ring.outline, `stop ${i} ${ring.tag} outline`).not.toBe('none');
        expect(ring.width, `stop ${i} ${ring.tag} outline width`).toBeGreaterThanOrEqual(3);
      }
      expect(stops).toBeGreaterThan(10);
    });

    test('interactive targets are at least 48x48 px', async ({ page }) => {
      await page.goto(path);
      const small = await page.evaluate(() =>
        [...document.querySelectorAll('button, .btn, .site-nav a, summary, .choice')]
          .map(el => ({ el: el as HTMLElement, r: el.getBoundingClientRect() }))
          .filter(({ el, r }) => el.offsetParent !== null && (r.height < 48 || r.width < 48))
          .map(({ el, r }) => `${el.tagName}.${el.className} ${Math.round(r.width)}x${Math.round(r.height)}`));
      expect(small).toEqual([]);
    });

    test('has one h1, a main landmark and a skip link', async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('main')).toHaveCount(1);
      await expect(page.locator('a.skip-link[href="#main"]')).toHaveCount(1);
    });
  });
}

test('the hidden attribute hides flex components such as .alert', async ({ page }) => {
  await page.goto('/style-guide.html');
  const hidden = page.locator('.alert[hidden]');
  await expect(hidden).toHaveCount(1);
  await expect(hidden).toBeHidden();
});

test('neutral inline status uses text colour, not the link colour', async ({ page }) => {
  await page.goto('/style-guide.html');
  const colours = await page.evaluate(() => {
    const status = document.querySelector('.status:not([class*="status--"])');
    return {
      status: status ? getComputedStyle(status).color : null,
      text: getComputedStyle(document.body).color,
    };
  });
  expect(colours.status).toBe(colours.text);
});
