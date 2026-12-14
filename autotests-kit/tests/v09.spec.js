// Вариант 9 · CRT-03 · итог корзины
// 9-нұсқа · CRT-03 · себет қорытындысы
import { test, expect } from '@playwright/test';

// Версия магазина: '2.0' или '1.0' · Дүкен нұсқасы: '2.0' немесе '1.0'
const VERSION = '2.0';

test('CRT-03 · 3 разных напитка: «Товары» = 3 600 ₸ · 3 түрлі сусын: «Товары» = 3 600 ₸', async ({ page }) => {
  // Латте 1 300 + Капучино 1 200 + Какао 1 100 = 3 600 ₸
  for (const id of [4, 3, 8]) {
    await page.goto(`product.html?id=${id}&version=${VERSION}`);
    await page.getByRole('button', { name: 'В корзину' }).click();
    await expect(page.getByText('Добавлено в корзину')).toBeVisible();
  }
  await page.goto('cart.html');
  await expect(page.getByRole('article')).toHaveCount(3);
  // Первая сумма справа — «Товары» · Оң жақтағы бірінші сома — «Товары»
  await expect(page.getByRole('complementary').first().locator('strong').first()).toHaveText('3 600 ₸');
});
