// Вариант 1 · CAT-01 · цены на карточках меню
// 1-нұсқа · CAT-01 · мәзір карточкаларындағы бағалар
import { test, expect } from '@playwright/test';

// Версия магазина: '2.0' или '1.0' · Дүкен нұсқасы: '2.0' немесе '1.0'
const VERSION = '2.0';

test('CAT-01 · У каждой цены в меню есть ₸ · Мәзірдегі әр бағада ₸ бар', async ({ page }) => {
  await page.goto(`menu.html?version=${VERSION}`);
  const prices = page.locator('article strong'); // цены на карточках · карточкалардағы бағалар
  await expect(prices.first()).toBeVisible();
  // Цен без «₸» должно быть 0 · «₸» жоқ бағалар саны 0 болуы керек
  await expect(prices.filter({ hasNotText: '₸' })).toHaveCount(0);
});
