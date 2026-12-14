// Проверка установки: магазин открывается · Орнатуды тексеру: дүкен ашылады
import { test, expect } from '@playwright/test';

test('Магазин открывается · Дүкен ашылады', async ({ page }) => {
  await page.goto('menu.html?version=2.0');
  await expect(page.getByRole('heading', { name: 'Меню', level: 1 })).toBeVisible();
});
