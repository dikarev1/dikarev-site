// Базовые проверки: каждая страница открывается, у неё правильный заголовок,
// нет ошибок в консоли и ничего не вылезает за ширину экрана.
const { test, expect } = require('@playwright/test');

const PAGES = [
  { path: '/', title: /Цифровой След/ },
  { path: '/blog/', title: /Блог/ },
  { path: '/photos/', title: /Фотографии/ },
  { path: '/padel/', title: /Падел/ },
  { path: '/padel/etiquette/', title: /./ },
  { path: '/padel/tournament/', title: /./ },
  { path: '/career/', title: /Карьера/ },
];

for (const { path, title } of PAGES) {
  test.describe(`страница ${path}`, () => {
    test('открывается без ошибок', async ({ page }) => {
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

      const res = await page.goto(path);
      expect(res.status(), 'HTTP-статус').toBe(200);
      await expect(page).toHaveTitle(title);
      await expect(page.locator('body')).not.toBeEmpty();
      expect(errors, 'ошибки в консоли').toEqual([]);
    });

    test('нет горизонтальной прокрутки', async ({ page }) => {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      );
      expect(overflow, 'страница шире экрана на столько пикселей').toBeLessThanOrEqual(1);
    });

    test('все картинки загрузились', async ({ page }) => {
      await page.goto(path, { waitUntil: 'load' });
      // подгружаем lazy-картинки
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 600) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 50));
        }
      });
      await page.waitForLoadState('networkidle');
      const broken = await page.$$eval('img', (imgs) =>
        imgs.filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.currentSrc || i.src)
      );
      expect(broken, 'битые картинки').toEqual([]);
    });
  });
}
