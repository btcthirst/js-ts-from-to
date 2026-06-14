# Advanced Types / Просунуті типи TypeScript

## 1. Mapped Types

Mapped types перебирають ключі існуючого типу і трансформують їх.

```ts
// Синтаксис: { [K in keyof T]: ... }

type Nullable<T> = {
  [K in keyof T]: T[K] | null;
};

type Flags<T> = {
  [K in keyof T]: boolean;
};

interface User { name: string; age: number; email: string }

type NullableUser = Nullable<User>;
// { name: string | null; age: number | null; email: string | null }

type UserFlags = Flags<User>;
// { name: boolean; age: boolean; email: boolean }
```

### Модифікатори в mapped types

```ts
// + додає, - видаляє модифікатор
type Mutable<T> = {
  -readonly [K in keyof T]: T[K]; // видаляє readonly
};

type AllRequired<T> = {
  [K in keyof T]-?: T[K]; // видаляє ?
};
```

### Remapping keys (`as`)

```ts
type Getters<T> = {
  [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K];
};

interface Config { host: string; port: number }

type ConfigGetters = Getters<Config>;
// { getHost: () => string; getPort: () => number }
```

---

## 2. Template Literal Types

TypeScript може маніпулювати рядковими типами на рівні типів.

```ts
type EventName = "click" | "focus" | "blur";
type EventHandler = `on${Capitalize<EventName>}`;
// "onClick" | "onFocus" | "onBlur"

type CssSize = `${number}${"px" | "em" | "rem" | "%"}`;
const valid: CssSize = "16px";   // ok
// const invalid: CssSize = "16vw"; // Error

// Побудова типу API ендпоінтів
type Resource = "user" | "post" | "comment";
type Action = "create" | "read" | "update" | "delete";
type Endpoint = `/${Resource}/${Action}`;
// "/user/create" | "/user/read" | ... (12 комбінацій)
```

### Вбудовані рядкові утиліти

```ts
type U = Uppercase<"hello">;    // "HELLO"
type L = Lowercase<"HELLO">;    // "hello"
type C = Capitalize<"hello">;   // "Hello"
type UN = Uncapitalize<"Hello">; // "hello"
```

---

## 3. Discriminated Unions (Tagged Unions)

Найнадійніший спосіб моделювати стани. Кожен варіант має literal-тег.

```ts
type Loading  = { status: "loading" };
type Success<T> = { status: "success"; data: T };
type Failure  = { status: "error"; message: string; code: number };

type AsyncState<T> = Loading | Success<T> | Failure;

// Звуження через switch — TypeScript знає точний тип у кожній гілці
function render<T>(state: AsyncState<T>): string {
  switch (state.status) {
    case "loading":
      return "...";
    case "success":
      return JSON.stringify(state.data); // state.data доступний
    case "error":
      return `Error ${state.code}: ${state.message}`;
  }
}
```

---

## 4. Conditional Types

```ts
// T extends U ? Yes : No
type IsArray<T> = T extends unknown[] ? true : false;

type A = IsArray<number[]>;  // true
type B = IsArray<string>;    // false

// infer — витягує тип з умови
type ElementType<T> = T extends (infer E)[] ? E : never;

type Num = ElementType<number[]>;  // number
type Str = ElementType<string[]>;  // string
type No  = ElementType<boolean>;   // never
```

### Розподільні conditional types

```ts
// Застосовуються до кожного члена union окремо
type Unwrap<T> = T extends Promise<infer U> ? U : T;

type Mixed = Unwrap<Promise<string> | number | Promise<boolean>>;
// string | number | boolean
```

---

## 5. Infer у глибших позиціях

```ts
// Перший аргумент функції
type FirstArg<T> = T extends (first: infer F, ...rest: never[]) => unknown ? F : never;

type Arg = FirstArg<(x: number, y: string) => void>; // number

// Значення в Promise (рекурсивно)
type DeepAwaited<T> = T extends Promise<infer U> ? DeepAwaited<U> : T;

type Resolved = DeepAwaited<Promise<Promise<Promise<number>>>>; // number
```

---

## 6. Satisfies оператор (TS 4.9+)

Перевіряє, що значення відповідає типу, але **зберігає вузький тип**.

```ts
type Palette = Record<string, [number, number, number] | string>;

// satisfies перевіряє тип, але інферить вужчий тип для кожного поля
const palette = {
  red: [255, 0, 0],
  green: "#00ff00",
  blue: [0, 0, 255],
} satisfies Palette;

// palette.red — [number, number, number], не string | [number, number, number]
palette.red.at(0); // ok
// palette.green.at(0); // Error — green is string, not array
```

---

## 7. Variance & Covariance

```ts
// Covariant (читання): Animal → Dog (safe to narrow)
type Producer<out T> = () => T;

// Contravariant (запис): Dog → Animal (safe to widen)
type Consumer<in T> = (value: T) => void;

// Invariant (і читання, і запис)
type ReadWrite<T> = { get(): T; set(v: T): void };
```

---

## Шпаргалка

| Конструкція | Призначення |
|---|---|
| `{ [K in keyof T]: ... }` | Mapped type |
| `{ [K in keyof T]-?: ... }` | Видалити optional |
| `` `${A}${B}` `` | Template literal type |
| `T extends U ? X : Y` | Conditional type |
| `infer R` | Витягти тип у conditional |
| `value satisfies T` | Перевірка типу зі збереженням вузького типу |
| `T & { __brand: 'X' }` | Branded / nominal type |
