// Навигация и ссылки: кнопки на главной ведут куда надо, внутренние ссылки не битые.
const { test, expect } = require('@playwright/test');

test('главная: кнопки разделов открывают нужные страницы', async ({ page }) => {
  const sections = [
    ['/blog/', /Блог/],
    ['/photos/', /Фотографии/],
    ['/padel/', /Падел/],
    ['/career/', /Карьера/],
  ];
  for (const [href, title] of sections) {
    await page.goto('/');
    await page.locator(`main a[href="${href}"], a[href="${href}"]`).first().click();
    await expect(page).toHaveURL(new RegExp(href.replace(/\//g, '\\/') + '?$'));
    await expect(page).toHaveTitle(title);
  }
});

test('главная: контакты на месте', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('a[href^="https://t.me/"]').first()).toBeVisible();
  await expect(page.locator('a[href^="mailto:"]').first()).toBeAttached();
});

test('блог: список постов, открытие поста и возврат назад', async ({ page }) => {
  await page.goto('/blog/');
  const posts = page.locator('.post-list li a');
  expect(await posts.count(), 'постов в блоге').toBeGreaterThan(0);

  const firstTitle = (await posts.first().innerText()).trim();
  await posts.first().click();
  await expect(page.locator('h1')).toContainText(firstTitle.slice(0, 20));
  await expect(page.locator('.post-content')).not.toBeEmpty();

  await page.locator('a.back').click();
  await expect(page).toHaveURL(/\/blog\/?$/);
});

test('все внутренние ссылки отвечают 200', async ({ page, request }) => {
  test.slow();
  const start = ['/', '/blog/', '/photos/', '/padel/', '/career/'];
  const seen = new Set();
  const broken = [];

  for (const p of start) {
    await page.goto(p);
    const hrefs = await page.$$eval('a[href]', (as) => as.map((a) => a.href));
    for (const href of hrefs) {
      const url = new URL(href);
      if (url.origin !== new URL(page.url()).origin) continue; // внешние не трогаем
      const key = url.pathname;
      if (seen.has(key)) continue;
      seen.add(key);
      const res = await request.get(key);
      if (res.status() >= 400) broken.push(`${key} → ${res.status()} (со страницы ${p})`);
    }
  }
  expect(broken, 'битые ссылки').toEqual([]);
});
