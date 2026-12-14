// Вариант 15 · ORD-02 · номер заказа
// 15-нұсқа · ORD-02 · тапсырыс нөмірі
//
// Что делает тест — простыми словами:
//   1. Оформляет заказ из 2 латте и запоминает его номер из надписи «Заказ №… принят».
//   2. Оформляет ещё один такой же заказ и запоминает его номер.
// Проверка: номера двух заказов разные.
// Тест упадёт (failed), если номера одинаковые.
//
// Тест не істейді — қарапайым тілмен:
//   1. 2 латтеден тапсырыс рәсімдеп, «Заказ №… принят» жазуынан оның нөмірін есте сақтайды.
//   2. Тағы сондай тапсырыс рәсімдеп, оның нөмірін есте сақтайды.
// Тексеру: екі тапсырыстың нөмірлері әртүрлі.
// Тест құлайды (failed), егер нөмірлер бірдей болса.

import { test, expect } from '@playwright/test';

// Версия магазина: '2.0' или '1.0' · Дүкен нұсқасы: '2.0' немесе '1.0'
const VERSION = '2.0';

// Оформить заказ и вернуть его номер · Тапсырыс беріп, нөмірін қайтару
async function placeOrder(page) {
    // Корзина на 2 600 ₸ и больше: в 2.0 заказ от 1 500 ₸ · Себет 2 600 ₸ және одан көп: 2.0-де тапсырыс 1 500 ₸-ден
    await page.goto(`product.html?id=4&version=${VERSION}`);
    await page.getByRole('spinbutton', { name: 'Количество' }).fill('2');
    await page.getByRole('button', { name: 'В корзину' }).click();
    await expect(page.getByText('Добавлено в корзину')).toBeVisible();
    await page.goto('checkout.html');
    // В 2.0 есть поле «Дата», в 1.0 его нет · 2.0-де «Дата» өрісі бар, 1.0-де жоқ
    if (VERSION === '2.0') await page.getByRole('textbox', { name: 'Дата' }).fill(new Date().toLocaleDateString('en-CA'));
    await page.getByRole('textbox', { name: 'Имя' }).fill('Аружан');
    await page.getByRole('textbox', { name: 'Телефон (+7…)' }).fill('+77011234567');
    await page.getByRole('textbox', { name: 'Адрес доставки' }).fill('Абая 10');
    await page.getByRole('button', { name: 'Подтвердить' }).click();
    const heading = page.getByRole('heading', { name: /принят/ });
    await expect(heading).toBeVisible();
    return heading.textContent(); // например «Заказ №1001 принят!»
}

test('ORD-02 · Два заказа — два разных номера · Екі тапсырыс — екі түрлі нөмір', async ({ page }) => {
  const first = await placeOrder(page);
  const second = await placeOrder(page);
  expect(second).not.toBe(first); // номера разные · нөмірлер әртүрлі
});
