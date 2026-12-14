// Вариант 19 · NAV-01 · переходы по магазину
// 19-нұсқа · NAV-01 · дүкен ішіндегі өтулер
import { test, expect } from '@playwright/test';

// Версия магазина: '2.0' или '1.0' · Дүкен нұсқасы: '2.0' немесе '1.0'
const VERSION = '2.0';

test('NAV-01 · «← В меню» на странице напитка ведёт в меню · Сусын бетіндегі «← В меню» мәзірге апарады', async ({ page }) => {
  await page.goto(`product.html?id=4&version=${VERSION}`);
  await page.getByRole('link', { name: '← В меню' }).click();
  await expect(page).toHaveURL(/menu\.html/);
  await expect(page.getByRole('heading', { name: 'Меню', level: 1 })).toBeVisible();
});
