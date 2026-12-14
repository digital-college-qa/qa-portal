// Вариант 5 · PRD-01 · количество на странице напитка
// 5-нұсқа · PRD-01 · сусын бетіндегі саны
import { test, expect } from '@playwright/test';

// Версия магазина: '2.0' или '1.0' · Дүкен нұсқасы: '2.0' немесе '1.0'
const VERSION = '2.0';

test('PRD-01 · Кнопкой «+» можно дойти до 10 · «+» батырмасымен 10-ға дейін жетуге болады', async ({ page }) => {
  await page.goto(`product.html?id=4&version=${VERSION}`);
  const plus = page.getByRole('button', { name: 'Увеличить' }); // кнопка «+»
  for (let i = 0; i < 9; i++) { // 9 нажатий: 1 → 10 · 9 рет басу: 1 → 10
    await expect(plus).toBeEnabled(); // «+» ещё можно нажать · «+» әлі басылады
    await plus.click();
  }
  await expect(page.getByRole('spinbutton', { name: 'Количество' })).toHaveValue('10');
});
