// Вариант 13 · ORD-01 · поле «Телефон»
// 13-нұсқа · ORD-01 · «Телефон» өрісі
import { test, expect } from '@playwright/test';

// Версия магазина: '2.0' или '1.0' · Дүкен нұсқасы: '2.0' немесе '1.0'
const VERSION = '2.0';

test('ORD-01 · Телефон с буквами — ошибка, заказа нет · Әріптері бар телефон — қате, тапсырыс жоқ', async ({ page }) => {
  // Корзина на 2 600 ₸ и больше: в 2.0 заказ от 1 500 ₸ · Себет 2 600 ₸ және одан көп: 2.0-де тапсырыс 1 500 ₸-ден
  await page.goto(`product.html?id=4&version=${VERSION}`);
  await page.getByRole('spinbutton', { name: 'Количество' }).fill('2');
  await page.getByRole('button', { name: 'В корзину' }).click();
  await expect(page.getByText('Добавлено в корзину')).toBeVisible();
  await page.goto('checkout.html');
  // В 2.0 есть поле «Дата», в 1.0 его нет · 2.0-де «Дата» өрісі бар, 1.0-де жоқ
  if (VERSION === '2.0') await page.getByRole('textbox', { name: 'Дата' }).fill(new Date().toLocaleDateString('en-CA'));
  await page.getByRole('textbox', { name: 'Имя' }).fill('Аружан');
  await page.getByRole('textbox', { name: 'Телефон (+7…)' }).fill('+7abcdefghij');
  await page.getByRole('textbox', { name: 'Адрес доставки' }).fill('Абая 10');
  await page.getByRole('button', { name: 'Подтвердить' }).click();
  await expect(page.getByText('Телефон: +7 и 10 цифр')).toBeVisible();
  await expect(page.getByText(/принят/)).toHaveCount(0); // заказа нет · тапсырыс жоқ
});
