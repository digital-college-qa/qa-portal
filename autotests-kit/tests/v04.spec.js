// Вариант 4 · CAT-01 · изображения в меню
// 4-нұсқа · CAT-01 · мәзірдегі суреттер
import { test, expect } from '@playwright/test';

// Версия магазина: '2.0' или '1.0' · Дүкен нұсқасы: '2.0' немесе '1.0'
const VERSION = '2.0';

test('CAT-01 · У каждой карточки загрузилась картинка · Әр карточканың суреті жүктелді', async ({ page }) => {
  await page.goto(`menu.html?version=${VERSION}`);
  await page.waitForLoadState('load'); // ждём, пока загрузятся картинки · суреттердің жүктелуін күтеміз
  // Названия напитков, у которых картинка не загрузилась (ширина 0) · Суреті жүктелмеген сусындар
  const broken = await page.locator('article img').evaluateAll(images =>
    images.filter(image => image.naturalWidth === 0).map(image => image.alt));
  expect(broken).toEqual([]); // список должен быть пустым · тізім бос болуы керек
});
