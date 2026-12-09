# ChromaScale

Інтерактивний вебзастосунок для фронтенд-розробників і вебдизайнерів: конвертер CSS-одиниць (`px / rem / em`), генератор адаптивного `clamp()` та конвертер колірних форматів (`HEX / RGB / HSL`) із перевіркою контрасту WCAG, збереженням історії в `localStorage` та підтримкою темної й світлої тем.

## Можливості MVP

- **Конвертер одиниць (`px ↔ rem / em`):** миттєвий двосторонній перерахунок від налаштованого `root font-size`, живий приклад розміру тексту, таблиця типової шкали (`12px`–`48px`) і копіювання в 1 клік.
- **Калькулятор `CSS clamp()`:** генерація формули плавної типографіки й відступів між `minViewport` та `maxViewport`, швидкі пресети та симулятор ширини екрана (`280px`–`1600px`).
- **Конвертер кольорів (`HEX ↔ RGB ↔ HSL`):** синхронний перерахунок із нативним color-picker, перевіркою контрасту WCAG проти світлого й темного тексту та рекомендацією читабельного кольору.
- **Історія обчислень (`localStorage`):** збереження до 12 результатів, швидке копіювання та завантаження параметрів назад у відповідний інструмент.

## Стек технологій

- **Framework:** React 19 + Vite 8
- **Styling:** CSS Modules (`*.module.css`) + CSS Custom Properties (`dark` / `light`)
- **Linting:** ESLint + Stylelint (`stylelint-config-standard`)
- **Package Manager:** pnpm

## Локальний запуск

```bash
pnpm install
pnpm dev
```

## Доступні скрипти

- `pnpm dev` — запуск локального сервера розробки
- `pnpm build` — production-збірка в директорію `dist/`
- `pnpm lint` — перевірка JS/JSX (ESLint) та CSS (Stylelint)
- `pnpm lint:css` — перевірка стилів через Stylelint
- `pnpm preview` — локальний перегляд зібраної production-версії

## Структура проєкту

```text
src/
├── components/
│   ├── PxRemConverter.jsx / .module.css
│   ├── ClampCalculator.jsx / .module.css
│   ├── ColorConverter.jsx / .module.css
│   └── HistoryList.jsx / .module.css
├── utils/
│   ├── unitMath.js
│   └── colorMath.js
├── App.jsx
├── App.module.css
├── index.css
└── main.jsx
```