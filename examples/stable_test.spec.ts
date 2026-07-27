// stable_test.spec.ts
// Стабильная, отказоустойчивая версия того же теста с использованием:
// 1. Accessibility-first локаторов (getByRole, getByText).
// 2. Web-First Assertions (авто-ожидание видимости элементов).
// 3. Отслеживания сетевых запросов (Network API Events) вместо таймаутов.

import { test, expect } from '@playwright/test';

test('should add product to cart (STABLE)', async ({ page }) => {
  await page.goto('https://example-shop.com/products');

  // Шаг 1: Используем локаторы доступности (getByRole) для поиска карточки товара.
  // Playwright автоматически подождет, пока кнопка станет доступной для клика.
  const productCard = page.locator('article').filter({ hasText: 'Product Name' });
  const addToCartButton = productCard.getByRole('button', { name: 'В корзину' });
  
  // Перехватываем API-ответ добавления в корзину для точного ожидания завершения запроса
  const cartResponsePromise = page.waitForResponse(response => 
    response.url().includes('/api/cart/add') && response.status() === 200
  );

  await addToCartButton.click();
  await cartResponsePromise; // Ожидаем завершения сетевой транзакции

  // Шаг 2: Клик по кнопке перехода в корзину с использованием локатора доступности
  const goToCartLink = page.getByRole('link', { name: 'Перейти в корзину' });
  await goToCartLink.click();

  // Шаг 3: Проверка успешного добавления с использованием Web-First Assertions
  // Метод expect(...).toBeVisible() выполняет auto-retry (по умолчанию до 5 секунд)
  // ожидая появления элемента в DOM.
  const cartItemTitle = page.getByRole('heading', { name: 'Product Name' });
  await expect(cartItemTitle).toBeVisible();
});
