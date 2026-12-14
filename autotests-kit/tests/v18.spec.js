// Вариант 18 · LOC-01 · корзина и оформление на KZ
// 18-нұсқа · LOC-01 · KZ тіліндегі себет пен рәсімдеу
//
// Что делает тест — простыми словами:
//   1. Открывает страницу Латте и переключает язык магазина на KZ.
//   2. Кладёт 2 латте кнопкой «Себетке».
//   3. Открывает корзину, потом оформление заказа.
// Проверка: заголовки страниц — «Себет» и «Тапсырысты рәсімдеу».
// Тест упадёт (failed), если заголовок на русском или другой.
//
// Тест не істейді — қарапайым тілмен:
//   1. Латте бетін ашып, дүкен тілін KZ-ке ауыстырады.
//   2. «Себетке» батырмасымен 2 латте салады.
//   3. Себетті, сосын тапсырысты рәсімдеуді ашады.
// Тексеру: бет тақырыптары — «Себет» және «Тапсырысты рәсімдеу».
// Тест құлайды (failed), егер тақырып орысша не басқа болса.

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
