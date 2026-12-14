// Настройки проекта · Жоба баптаулары
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  // Отчёт: список в терминале + HTML-отчёт (npx playwright show-report)
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    // Адрес магазина qala coffe · qala coffe дүкенінің мекенжайы
    baseURL: 'https://digital-college-qa.github.io/qa-portal/',
    // Браузер Edge — он уже есть в Windows · Edge браузері Windows-та бар
    channel: 'msedge',
    // Запись шагов и скриншоты для отчёта · Есептегі қадамдар мен скриншоттар
    trace: 'on',
    screenshot: 'on',
  },
});
