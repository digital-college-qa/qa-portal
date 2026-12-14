// Вариант 6 · CRT-01 · счётчик корзины в шапке
// 6-нұсқа · CRT-01 · жоғарғы жолақтағы себет санағышы
//
// Что делает тест — простыми словами:
//   1. Кладёт в корзину 5 латте.
//   2. Потом кладёт 5 капучино.
// Проверка: вверху страницы есть ссылка «Корзина 10».
// Тест упадёт (failed), если вверху другое число.
//
// Тест не істейді — қарапайым тілмен:
//   1. Себетке 5 латте салады.
//   2. Сосын 5 капучино салады.
// Тексеру: беттің жоғарғы жағында «Корзина 10» сілтемесі бар.
// Тест құлайды (failed), егер жоғарыда басқа сан болса.

import { test, expect } from '@playwright/test';

// Версия магазина: '2.0' или '1.0' · Дүкен нұсқасы: '2.0' немесе '1.0'
const VERSION = '2.0';

test('CRT-01 · 5 латте + 5 капучино — в шапке «Корзина 10» · 5 латте + 5 капучино — жоғарыда «Корзина 10»', async ({ page }) => {
  await page.goto(`product.html?id=4&version=${VERSION}`); // Латте
  await page.getByRole('spinbutton', { name: 'Количество' }).fill('5');
  await page.getByRole('button', { name: 'В корзину' }).click();
  await expect(page.getByText('Добавлено в корзину')).toBeVisible();
  await page.goto('product.html?id=3'); // Капучино
  await page.getByRole('spinbutton', { name: 'Количество' }).fill('5');
  await page.getByRole('button', { name: 'В корзину' }).click();
  await expect(page.getByRole('link', { name: 'Корзина 10' })).toBeVisible();
});
