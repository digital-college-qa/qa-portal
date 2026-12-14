// Вариант 16 · ORD-03 · корзина и экран после заказа
// 16-нұсқа · ORD-03 · тапсырыстан кейінгі себет пен экран
//
// Что делает тест — простыми словами:
//   1. Кладёт в корзину Латте, Капучино и Какао.
//   2. Оформляет заказ.
//   3. Открывает корзину.
// Проверка: заказ принят, а корзина после него пуста.
// Тест упадёт (failed), если заказ не принят или в корзине что-то осталось.
//
// Тест не істейді — қарапайым тілмен:
//   1. Себетке Латте, Капучино және Какао салады.
//   2. Тапсырыс рәсімдейді.
//   3. Себетті ашады.
// Тексеру: тапсырыс қабылданды, ал одан кейін себет бос.
// Тест құлайды (failed), егер тапсырыс қабылданбаса немесе себетте бірдеңе қалса.

import { test, expect } from '@playwright/test';

// Версия магазина: '2.0' или '1.0' · Дүкен нұсқасы: '2.0' немесе '1.0'
const VERSION = '2.0';

test('ORD-03 · После заказа из 2 напитков корзина пуста · 2 сусыннан тұратын тапсырыстан кейін себет бос', async ({ page }) => {
  // Корзина на 3 600 ₸ и больше: в 2.0 заказ от 1 500 ₸ · Себет 2 600 ₸ және одан көп: 2.0-де тапсырыс 1 500 ₸-ден
  await page.goto(`product.html?id=4&version=${VERSION}`);
  await page.getByRole('spinbutton', { name: 'Количество' }).fill('1');
  await page.getByRole('button', { name: 'В корзину' }).click();
  await expect(page.getByText('Добавлено в корзину')).toBeVisible();
  await page.goto(`product.html?id=3&version=${VERSION}`);
  await page.getByRole('spinbutton', { name: 'Количество' }).fill('1');
  await page.getByRole('button', { name: 'В корзину' }).click();
  await expect(page.getByText('Добавлено в корзину')).toBeVisible();
  await page.goto(`product.html?id=8&version=${VERSION}`);
  await page.getByRole('spinbutton', { name: 'Количество' }).fill('1');
  await page.getByRole('button', { name: 'В корзину' }).click();
  await expect(page.getByText('Добавлено в корзину')).toBeVisible();
  await page.goto('checkout.html');
  // В 2.0 есть поле «Дата», в 1.0 его нет · 2.0-де «Дата» өрісі бар, 1.0-де жоқ
  if (VERSION === '2.0') await page.getByRole('textbox', { name: 'Дата' }).fill(new Date().toLocaleDateString('en-CA'));
  await page.getByRole('textbox', { name: 'Имя' }).fill('Аружан');
  await page.getByRole('textbox', { name: 'Телефон (+7…)' }).fill('+77011234567');
  await page.getByRole('textbox', { name: 'Адрес доставки' }).fill('Абая 10');
  await page.getByRole('button', { name: 'Подтвердить' }).click();
  await expect(page.getByRole('heading', { name: /принят/ })).toBeVisible();
  await page.goto('cart.html');
  await expect(page.getByText('Корзина пуста')).toBeVisible();
});
