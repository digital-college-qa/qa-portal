// Вариант 18 · LOC-01 · корзина и оформление на KZ
// 18-нұсқа · LOC-01 · KZ тіліндегі себет пен рәсімдеу
import { test, expect } from '@playwright/test';

// Версия магазина: '2.0' или '1.0' · Дүкен нұсқасы: '2.0' немесе '1.0'
const VERSION = '2.0';

test('LOC-01 · KZ: оформление заказа тоже на KZ · KZ: тапсырысты рәсімдеу де KZ тілінде', async ({ page }) => {
  await page.goto(`product.html?id=4&version=${VERSION}`); // Латте
  await page.getByRole('banner').last().getByRole('button', { name: 'KZ' }).click();
  await page.getByRole('spinbutton').fill('2');
  await page.getByRole('button', { name: 'Себетке' }).click();
  await page.goto('cart.html');
  await expect(page.getByRole('heading', { name: 'Себет', level: 1 })).toBeVisible();
  await page.goto('checkout.html');
  await expect(page.getByRole('heading', { name: 'Тапсырысты рәсімдеу', level: 1 })).toBeVisible();
});
