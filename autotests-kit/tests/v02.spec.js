// Вариант 2 · CAT-02 · состав меню
// 2-нұсқа · CAT-02 · мәзір құрамы
import { test, expect } from '@playwright/test';

// Версия магазина: '2.0' или '1.0' · Дүкен нұсқасы: '2.0' немесе '1.0'
const VERSION = '2.0';

test('CAT-02 · Надпись над меню = число карточек · Мәзір үстіндегі жазу = карточкалар саны', async ({ page }) => {
  await page.goto(`menu.html?version=${VERSION}`);
  const label = await page.getByText(/в меню$/).textContent(); // например «6 в меню»
  const number = parseInt(label); // число из надписи · жазудағы сан
  await expect(page.getByRole('article')).toHaveCount(number);
});
