// Вариант 20 · UI-01 · магазин на ширине 375 px
// 20-нұсқа · UI-01 · 375 px еніндегі дүкен
//
// Что делает тест — простыми словами:
//   1. Делает окно шириной 375 px — как экран телефона.
//   2. Кладёт в корзину 2 латте и открывает оформление заказа.
// Проверка: кнопка «Подтвердить» видна, а страница не шире 375 px — листать вбок не нужно.
// Тест упадёт (failed), если страница шире экрана.
//
// Тест не істейді — қарапайым тілмен:
//   1. Терезені 375 px етеді — телефон экраны сияқты.
//   2. Себетке 2 латте салып, тапсырысты рәсімдеуді ашады.
// Тексеру: «Подтвердить» батырмасы көрінеді, ал бет 375 px-тен кең емес — көлденең айналдыру керек емес.
// Тест құлайды (failed), егер бет экраннан кең болса.

import { test, expect } from '@playwright/test';

// Версия магазина: '2.0' или '1.0' · Дүкен нұсқасы: '2.0' немесе '1.0'
const VERSION = '2.0';

test('UI-01 · 375 px: оформление без прокрутки вбок · 375 px: рәсімдеу көлденең айналдырусыз', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 }); // ширина телефона · телефон ені
  await page.goto(`product.html?id=4&version=${VERSION}`);
  await page.getByRole('spinbutton', { name: 'Количество' }).fill('2');
  await page.getByRole('button', { name: 'В корзину' }).click();
  await expect(page.getByText('Добавлено в корзину')).toBeVisible();
  await page.goto('checkout.html');
  await expect(page.getByRole('button', { name: 'Подтвердить' })).toBeVisible();
  // Ширина страницы не больше ширины экрана · Бет ені экран енінен аспайды
  const pageWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(pageWidth).toBeLessThanOrEqual(375);
});
