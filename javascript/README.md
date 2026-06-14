# JavaScript

## Файли

| Файл | Теми |
|---|---|
| [01-variables-types.js](./01-variables-types.js) | `var` / `let` / `const`, типи, coercion, `==` vs `===` |
| [02-functions.js](./02-functions.js) | Function declaration vs expression, arrow, IIFE, rest/spread |
| [03-arrays-objects.js](./03-arrays-objects.js) | Деструктуризація, spread, методи масивів, optional chaining |
| [04-async.js](./04-async.js) | Callbacks → Promises → async/await, `Promise.all/race/allSettled` |
| [05-classes.js](./05-classes.js) | Class syntax, наслідування, приватні поля, статичні методи |
| [closures.md](./closures.md) | Замикання, scope chain, практичні приклади |

## Ключові gotchas

```js
// typeof null === 'object'  — баг мови з 1995 року
// 0 == false === true       — завжди використовуй ===
// var — function scope, let/const — block scope
// this залежить від КОНТЕКСТУ виклику, не від місця оголошення
```
