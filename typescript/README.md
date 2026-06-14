# TypeScript

## Файли

| Файл | Теми |
|---|---|
| [01-basic-types.ts](./01-basic-types.ts) | Примітиви, масиви, tuple, enum, `unknown`, `never` |
| [02-interfaces-types.ts](./02-interfaces-types.ts) | `interface` vs `type`, extension, intersection |
| [03-generics.ts](./03-generics.ts) | Generic functions, constraints, conditional types |
| [04-utility-types.ts](./04-utility-types.ts) | `Partial`, `Required`, `Pick`, `Omit`, `Record`, `ReturnType` та інші |
| [advanced-types.md](./advanced-types.md) | Mapped types, template literals, discriminated unions |

## Запуск

```bash
# виконати ts-node (встановити глобально або npx)
npx ts-node 01-basic-types.ts
```

## Ключові принципи

- TypeScript — **структурна** типізація (duck typing), не номінальна
- `any` вимикає перевірку — уникай; використовуй `unknown` якщо тип невідомий
- `type` і `interface` взаємозамінні для об'єктів; `interface` підтримує `extends` і declaration merging
- Generics дозволяють писати типобезпечний код без дублювання
