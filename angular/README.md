# Angular

## Файли

| Файл | Теми |
|---|---|
| [01-components.ts](./01-components.ts) | Компоненти, lifecycle hooks, signals, input/output |
| [02-services-di.ts](./02-services-di.ts) | Services, DI, провайдери, injection tokens |
| [03-rxjs.ts](./03-rxjs.ts) | Operators, Subject, BehaviorSubject, async pipe |
| [architecture.md](./architecture.md) | Standalone, signals vs RxJS, control flow, lazy loading |

## Версія

Angular 17+ (Standalone Components, Signals, new control flow `@if/@for`)

## Запуск

Файли демонструють патерни — для повного проєкту:

```bash
npx @angular/cli new my-app --standalone
cd my-app && ng serve
```

## Ключові принципи

- **Standalone** — використовуй `standalone: true` замість NgModule (Angular 17+)
- **Signals** — реактивний стан без RxJS там де не потрібні потоки
- **DI** — сервіси як `providedIn: 'root'` є синглтонами; `inject()` замість constructor injection
- **OnPush** — `ChangeDetectionStrategy.OnPush` для всіх компонентів за замовчуванням
