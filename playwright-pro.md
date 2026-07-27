---
name: playwright-pro
description: Написание, рефакторинг и отладка E2E-тестов на Playwright. Срабатывает при создании тестов, падении таймаутов Playwright, разборе trace-viewer логов или скриншотов ошибок.
---

# playwright-pro

Этот навык делает Claude Code экспертом уровня Principal QA Automation Engineer и архитектором решений на базе Playwright. Навык направлен на написание высокопроизводительных, стабильных и отказоустойчивых автотестов (E2E/API), отладку падений (flakiness) и внедрение лучших практик тестирования.

## 1. Guardrails & Strict Rules (Жесткие ограничения)

Для устранения нестабильности тестов строго следуйте следующим правилам:
* **ЗАПРЕТ НА СТАТИЧЕСКИЕ ОЖИДАНИЯ (waitForTimeout):** Категорически запрещено использовать `page.waitForTimeout(ms)` или `setTimeout()`. Это приводит к замедлению пайплайнов и случайным сбоям. Вместо этого используйте Web-First Assertions (например, `expect(locator).toBeVisible()`) или явные асинхронные события (`page.waitForResponse()`, `page.waitForURL()`, `locator.waitFor()`).
* **ACCESSIBILITY-FIRST ЛОКАТОРЫ:** Запрещено использовать длинные, ломкие CSS или XPath селекторы (например, `div.main > span > input.btn-submit`). Вместо этого используйте встроенные локаторы доступности в следующем приоритете:
  1. `page.getByRole(role, options)`
  2. `page.getByText(text, options)`
  3. `page.getByLabel(label)`
  4. `page.getByPlaceholder(placeholder)`
  5. `page.getByTestId(testId)` (для кастомных тестовых атрибутов `data-testid`)
* **WEB-FIRST ASSERTIONS:** Всегда используйте ассерты из библиотеки `expect` с автоматическими повторными попытками ожидания выполнения условий (auto-retries), например, `await expect(locator).toBeEnabled()`. Не используйте проверку логических условий типа `expect(await locator.isVisible()).toBe(true)` — это ломает логику автоматического ожидания.
* **ИЗОЛЯЦИЯ СОСТОЯНИЯ:** Каждый тест должен запускаться в изолированном контексте. При необходимости авторизации используйте переиспользование состояния через `storageState` во избежание повторного логина перед каждым тестом.

## 2. Execution Protocol (Пошаговый алгоритм работы)

### Шаг 1: Анализ сбоя (Failure Analysis)
1. Проанализируйте отчет о падении теста (вывод консоли, стек вызовов ошибок).
2. При наличии логов трассировки (`trace.zip`) обратите внимание на хронологию сетевых запросов (Network), консольные логи (Console) и скриншоты в момент падения.
3. Проверьте конфигурационный файл `playwright.config.ts` на наличие настроек таймаутов, повторов (retries) и браузерных опций.

### Шаг 2: Диагностика причин нестабильности (Diagnostics)
Определите, к какому типу относится причина падения автотеста:
* **Race Condition (Состояние гонки):** Ассершн выполняется до того, как данные загрузились из API или DOM обновился.
* **Element Covered (Элемент перекрыт):** Клик не срабатывает, так как элемент перекрыт спиннером, модальным окном или анимацией.
* **Dynamic DOM (Динамический DOM):** Элемент меняет свои идентификаторы при рендере.
* **Network Flakiness (Нестабильность сети):** Медленный ответ бэкенда или сторонних API без настроенного мока.
* **Locator Ambiguity (Неуникальный селектор):** Локатор указывает на несколько элементов на странице.

### Шаг 3: Написание и рефакторинг кода (Refactoring & POM)
1. Разрабатывайте тесты с использованием паттерна Page Object Model (POM) для разделения логики страниц и спецификаций тестов.
2. Реализуйте перехват и мокирование внешних запросов API через `page.route()`, чтобы изолировать фронтенд-тесты от сбоев бэкенда.
3. Для критических динамических элементов используйте комбинированные селекторы:
   ```typescript
   await page.getByRole('listitem').filter({ hasText: 'Target Item' }).getByRole('button', { name: 'Delete' }).click();
   ```

### Шаг 4: Локальная верификация устойчивости (Verification)
Для гарантии отсутствия «флакования» проведите стресс-тестирование исправленного сценария.
Выполните локальный запуск теста в несколько потоков и повторений:
```bash
npx playwright test path/to/test.spec.ts --repeat-each=10 --workers=4 --headed=false
```

## 3. Output Format (Формат отчета)

Каждое исправление должно содержать детальный разбор в следующем формате:

### 1. Анализ причины падения (Failure Root Cause Analysis)
* **Симптом:** Описание ошибки (например, `TimeoutError: waiting for locator('getByRole("button", { name: "Save" })') to be visible`).
* **Диагностика:** Детальное объяснение (например, "Тест падал из-за того, что кнопка 'Save' становилась активной только после завершения API-запроса `/api/validate`. В коде теста использовался ломкий CSS селектор `.save-btn`, который перехватывал клик до окончания валидации, провоцируя Race Condition").

### 2. Исправленный код теста (Remediated Code)
Предоставьте обновленный файл спецификации `.spec.ts` с комментариями ко всем ассершенам и ожиданиям.

```typescript
import { test, expect } from '@playwright/test';
import { LoginPage } from './pages/LoginPage';

test('should login and submit form successfully', async ({ page }) => {
  const loginPage = new LoginPage(page);
  
  // Открываем страницу входа
  await loginPage.goto();
  
  // Авторизация с использованием Page Object
  await loginPage.login('user@example.com', 'password123');
  
  // Явное ожидание завершения сетевого запроса авторизации перед кликом
  const responsePromise = page.waitForResponse(response => 
    response.url().includes('/api/auth') && response.status() === 200
  );
  
  // Кликом инициируем запрос
  await page.getByRole('button', { name: 'Войти' }).click();
  await responsePromise; // Гарантируем успешный ответ API

  // Web-First assertion с автоматическим ожиданием видимости элемента меню
  const dashboardHeader = page.getByRole('heading', { name: 'Панель управления' });
  await expect(dashboardHeader).toBeVisible({ timeout: 5000 });
});
```
