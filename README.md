# Claude Code Skill: playwright-pro

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Playwright](https://img.shields.io/badge/Playwright-E2E%20Testing-green)](https://playwright.dev/)
[![Claude Code](https://img.shields.io/badge/Claude%20Code-Compatible-blueviolet)](https://github.com/features/copilot)

Навык (Skill) для **Claude Code**, спроектированный для разработки, рефакторинга и отладки надежных E2E и интеграционных автотестов на базе фреймворка **Playwright**.

Этот репозиторий представляет собой законченный модуль навыка для Claude Code, направленный на устранение нестабильности тестов (flakiness) и ускорение выполнения тестовых пайплайнов.

---

## 📂 Структура проекта

```text
playwright-pro/
├── playwright-pro.md        # Ядро навыка (системные инструкции, правила и протокол)
├── README.md                # Описание навыка и руководство по установке
├── scripts/
│   └── run_tests.ps1        # PowerShell-скрипт стресс-тестирования сценариев на стабильность
└── examples/
    ├── flaky_test.spec.ts   # Пример нестабильного теста с плохими практиками
    └── stable_test.spec.ts  # Пример стабильного, оптимизированного теста
```

---

## 🚀 Основные возможности

* 🚫 **Уничтожение Flakiness**: Полная блокировка использования статических задержек (`page.waitForTimeout`). Внедрение асинхронных ожиданий событий и ответов API.
* ♿ **Accessibility-First локаторы**: Замена хрупких CSS/XPath путей на устойчивые локаторы доступности (`getByRole`, `getByLabel`, `getByTestId`).
* ⚡ **Web-First Assertions**: Проверка состояния интерфейса с автоматическим повторением попыток (auto-retry) от Playwright (`expect(...).toBeVisible()`).
* 📊 **Анализ Трассировок**: Инструкции по разбору логов сбоев и файлов трассировки (`trace.zip`) для быстрого нахождения причин падений.
* 🔄 **Стресс-тестирование**: Утилиты для многократного запуска тестов с целью подтверждения их стабильности перед пушем в репозиторий.

---

## 📦 Установка и интеграция

Чтобы использовать этот навык в Claude Code:

1. Убедитесь, что у вас есть директория для пользовательских навыков:
   ```bash
   mkdir -p ~/.claude/skills/
   ```
2. Скопируйте файл `playwright-pro.md` в эту директорию:
   ```bash
   cp playwright-pro.md ~/.claude/skills/
   ```
3. Claude Code автоматически активирует этот навык, если в контексте появляются файлы `.spec.ts`/`.spec.js`, файлы конфигурации `playwright.config.ts`, логи Trace Viewer или скриншоты падений тестов.

---

## 🛠️ Как это работает (Алгоритм выполнения)

```mermaid
graph TD
    A[Сбой теста / Создание нового сценария] --> B[Шаг 1: Анализ логов ошибок или trace.zip]
    B --> C[Шаг 2: Диагностика причин сбоя Race Condition / Blocked DOM]
    C --> D[Шаг 3: Переписывание на Web-First Assertions и POM]
    D --> E[Шаг 4: Локальное стресс-тестирование через run_tests.ps1]
    E --> F[Шаг 5: Вывод исправленного кода с комментариями к проверкам]
```

---

## 📄 Лицензия

Проект распространяется под лицензией [MIT](LICENSE).
