// Вариант 7 · CRT-02 · повторное добавление напитка
// 7-нұсқа · CRT-02 · сусынды қайта қосу
import { test, expect } from '@playwright/test';

// Версия магазина: '2.0' или '1.0' · Дүкен нұсқасы: '2.0' немесе '1.0'
const VERSION = '2.0';

test('CRT-02 · Латте два раза — одна строка в корзине · Латте екі рет — себетте бір жол', async ({ page }) => {
  await page.goto(`product.html?id=4&version=${VERSION}`); // Латте
  await page.getByRole('button', { name: 'В корзину' }).click();
  await expect(page.getByText('Добавлено в корзину')).toBeVisible();
  await page.getByRole('button', { name: 'В корзину' }).click();
  await page.goto('cart.html');
  await expect(page.getByRole('article')).toHaveCount(1); // одна строка · бір жол
});
