// Вариант 17 · LOC-01 · меню и страницы напитков на KZ
// 17-нұсқа · LOC-01 · KZ тіліндегі мәзір мен сусын беттері
import { test, expect } from '@playwright/test';

// Версия магазина: '2.0' или '1.0' · Дүкен нұсқасы: '2.0' немесе '1.0'
const VERSION = '2.0';

test('LOC-01 · KZ: на странице Эспрессо кнопка «Себетке» · KZ: Эспрессо бетінде «Себетке» батырмасы', async ({ page }) => {
  await page.goto(`menu.html?version=${VERSION}`);
  // KZ в шапке магазина (вторая шапка страницы) · Дүкен жолағындағы KZ
  await page.getByRole('banner').last().getByRole('button', { name: 'KZ' }).click();
  await expect(page.getByRole('heading', { name: 'Мәзір', level: 1 })).toBeVisible();
  await page.goto('product.html?id=1'); // Эспрессо
  await expect(page.getByRole('button', { name: 'Себетке' })).toBeVisible();
});
