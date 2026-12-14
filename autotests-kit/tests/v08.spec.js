// Вариант 8 · CRT-03 · сумма строки в корзине
// 8-нұсқа · CRT-03 · себеттегі жол сомасы
//
// Что делает тест — простыми словами:
//   1. Кладёт в корзину 3 латте (1 300 ₸ за штуку).
//   2. Открывает корзину и меняет количество Латте на 2.
// Проверка: в строке Латте сумма 2 600 ₸.
// Тест упадёт (failed), если сумма строки другая.
//
// Тест не істейді — қарапайым тілмен:
//   1. Себетке 3 латте салады (данасы 1 300 ₸).
//   2. Себетті ашып, Латте санын 2-ге өзгертеді.
// Тексеру: Латте жолында сома 2 600 ₸.
// Тест құлайды (failed), егер жол сомасы басқа болса.

import { test, expect } from '@playwright/test';

// Версия магазина: '2.0' или '1.0' · Дүкен нұсқасы: '2.0' немесе '1.0'
const VERSION = '2.0';

test('CRT-03 · 3 латте → 2: сумма строки 2 600 ₸ · 3 латте → 2: жол сомасы 2 600 ₸', async ({ page }) => {
  await page.goto(`product.html?id=4&version=${VERSION}`); // Латте, 1 300 ₸
  await page.getByRole('spinbutton', { name: 'Количество' }).fill('3');
  await page.getByRole('button', { name: 'В корзину' }).click();
  await expect(page.getByText('Добавлено в корзину')).toBeVisible();
  await page.goto('cart.html');
  await page.getByRole('spinbutton', { name: 'Количество Латте' }).fill('2');
  await page.getByRole('spinbutton', { name: 'Количество Латте' }).press('Tab');
  await expect(page.getByRole('article').first()).toContainText('2 600 ₸');
});
