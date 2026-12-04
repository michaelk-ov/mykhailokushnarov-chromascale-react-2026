# ChromaScale

Інтерактивний вебзастосунок для фронтенд-розробників і вебдизайнерів: конвертер CSS-одиниць (`px / rem / em`), генератор адаптивного `clamp()` та конвертер колірних форматів (`HEX / RGB / HSL`) із підтримкою світлої й темної тем.

## Стек технологій

- **Framework:** React 19 + Vite 8
- **Styling:** CSS Modules (`*.module.css`) + CSS Custom Properties (`light` / `dark`)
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
├── components/      # React-компоненти інтерфейсу
├── utils/           # Чисті утиліти для обчислень одиниць і кольорів
├── App.jsx          # Кореневий компонент і керування темою
├── App.module.css   # Модульні стилі головного макета
├── index.css        # Глобальні токени світлої й темної тем
└── main.jsx         # Точка входу React
```