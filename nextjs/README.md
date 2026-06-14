# Next.js

## Файли

| Файл | Теми |
|---|---|
| [01-data-fetching.ts](./01-data-fetching.ts) | Server Components, `fetch`, cache, revalidate |
| [routing.md](./routing.md) | App Router, layouts, loading/error, intercepting routes |

## Версія

Next.js 14+ (App Router)

## Ключові принципи

- **Server Components за замовчуванням** — виконуються на сервері, не надсилають JS клієнту
- `"use client"` — явно позначай клієнтські компоненти (потрібен стан, ефекти, браузерні API)
- **Кешування** — `fetch` в App Router кешується за замовчуванням; контролюй через `cache` / `revalidate`
- **Server Actions** — функції на сервері, що викликаються з клієнта (форми, мутації)
