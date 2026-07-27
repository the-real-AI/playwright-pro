// flaky_test.spec.ts
// Пример крайне нестабильного теста:
// 1. Использование page.waitForTimeout() для ожидания рендеринга страницы.
// 2. Ломкие CSS селекторы (div > form > table > tr:nth-child(2) > td > input).
// 3. Отсутствие Web-First Assertions (проверка через isVisible() без авто-ожиданий).

import { test, expect } from '@playwright/test';

test('should add product to cart (FLAKY)', async ({ page }) => {
  await page.goto('https://example-shop.com/products');

  // Ужасная практика: статическое ожидание 3 секунд.
  // Если сеть медленная — тест упадет. Если быстрая — мы просто теряем время.
  await page.waitForTimeout(3000);

  // Хрупкий CSS селектор. При минимальном изменении разметки верстки тест сломается.
  await page.click('.product-list > div:nth-child(1) > div.actions > button.add-to-cart');

  // Опять статическое ожидание анимации корзины.
  await page.waitForTimeout(1000);

  // Переход в корзину через клик по тексту без учета роли элемента.
  await page.click('text=Перейти в корзину');
  
  await page.waitForTimeout(2000);

  // Нестабильный ассерт: isVisible() возвращает boolean мгновенно. 
  // Если DOM не успел обновиться, вернется false и тест упадет.
  const isProductVisible = await page.locator('.cart-item-title').isVisible();
  expect(isProductVisible).toBe(true);
});
