// Вариант 10 · CRT-04 · удаление строк из корзины
// 10-нұсқа · CRT-04 · себеттен жолдарды жою
import { test, expect } from '@playwright/test';

// Версия магазина: '2.0' или '1.0' · Дүкен нұсқасы: '2.0' немесе '1.0'
const VERSION = '2.0';

test('CRT-04 · Удалить вторую строку — первая остаётся · Екінші жолды жою — бірінші қалады', async ({ page }) => {
  await page.goto(`product.html?id=4&version=${VERSION}`); // 1-я строка: Латте
  await page.getByRole('button', { name: 'В корзину' }).click();
  await expect(page.getByText('Добавлено в корзину')).toBeVisible();
  await page.goto('product.html?id=3'); // 2-я строка: Капучино
  await page.getByRole('button', { name: 'В корзину' }).click();
  await expect(page.getByText('Добавлено в корзину')).toBeVisible();
  await page.goto('cart.html');
  await page.getByRole('article').nth(1).getByRole('button', { name: 'Удалить' }).click(); // nth(1) — вторая · екіншісі
  await expect(page.getByRole('article')).toHaveCount(1);
  await expect(page.getByRole('article')).toContainText('Латте');
});
