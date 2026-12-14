// Вариант 11 · CRT-05 · пустая корзина
// 11-нұсқа · CRT-05 · бос себет
import { test, expect } from '@playwright/test';

// Версия магазина: '2.0' или '1.0' · Дүкен нұсқасы: '2.0' немесе '1.0'
const VERSION = '2.0';

test('CRT-05 · В пустой корзине нет «Оформить заказ» · Бос себетте «Оформить заказ» жоқ', async ({ page }) => {
  await page.goto(`cart.html?version=${VERSION}`);
  await expect(page.getByText('Корзина пуста')).toBeVisible();
  await expect(page.getByRole('link', { name: 'В меню' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Оформить заказ' })).toHaveCount(0);
});
