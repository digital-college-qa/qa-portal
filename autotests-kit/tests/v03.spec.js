// Вариант 3 · CAT-03 · цена на странице напитка
// 3-нұсқа · CAT-03 · сусын бетіндегі баға
import { test, expect } from '@playwright/test';

// Версия магазина: '2.0' или '1.0' · Дүкен нұсқасы: '2.0' немесе '1.0'
const VERSION = '2.0';

test('CAT-03 · Цена Эспрессо на странице = цена в меню · Эспрессо бетіндегі баға = мәзірдегі баға', async ({ page }) => {
  await page.goto(`menu.html?version=${VERSION}`);
  const card = page.getByRole('article').filter({ has: page.getByRole('heading', { name: 'Эспрессо' }) });
  const menuPrice = await card.locator('strong').textContent(); // цена в меню · мәзірдегі баға
  await card.getByRole('link', { name: 'Выбрать' }).click();
  await expect(page.locator('main strong').first()).toHaveText(menuPrice);
});
