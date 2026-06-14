# React

## Файли

| Файл | Теми |
|---|---|
| [01-hooks.tsx](./01-hooks.tsx) | `useState`, `useEffect`, `useCallback`, `useMemo`, `useRef`, `useReducer` |
| [02-context.tsx](./02-context.tsx) | `createContext`, `useContext`, провайдер, кастомний хук |
| [patterns.md](./patterns.md) | Compound components, render props, HOC, кастомні хуки |

## Запуск

Файли `.tsx` — для React-проєкту (Vite/CRA/Next.js). Для перевірки типів:

```bash
npx tsc --noEmit
```

## Ключові принципи

- Стан — мінімальний і нормалізований; не дублюй те, що можна обчислити
- `useEffect` — для синхронізації з зовнішніми системами, не для «реакцій» на стан
- `useCallback` / `useMemo` — оптимізація, не шаблон за замовчуванням
- Виноси логіку в кастомні хуки (`use*`), компонент — лише відображення
