# Closures / Замикання

## Що таке замикання?

Замикання — це функція, яка **пам'ятає** змінні зі свого лексичного оточення (scope), навіть після того, як це оточення завершило виконання.

Іншими словами: внутрішня функція «захоплює» змінні зовнішньої функції і тримає їх живими.

```
[Outer Function Scope]
  ↓  (inner function закриває над цим scope)
[Inner Function]
```

## Базовий приклад

```js
function makeCounter() {
  let count = 0; // ← ця змінна "закрита" в замиканні

  return {
    increment() { count++; },
    decrement() { count--; },
    value()     { return count; },
  };
}

const counter = makeCounter();
counter.increment();
counter.increment();
counter.increment();
counter.decrement();
console.log(counter.value()); // 2

// count недоступний ззовні — справжня приватність без класів
console.log(counter.count); // undefined
```

## Scope chain (ланцюжок областей видимості)

JS шукає змінну в:
1. Локальному scope функції
2. Scope обгортаючої функції (і так далі вверх)
3. Глобальному scope
4. Якщо не знайдено → `ReferenceError`

```js
const global = "global";

function outer() {
  const outerVar = "outer";

  function inner() {
    const innerVar = "inner";
    // inner бачить: innerVar, outerVar, global
    console.log(innerVar, outerVar, global);
  }

  inner();
}

outer(); // "inner" "outer" "global"
```

## Класичний gotcha: замикання в циклі

```js
// ❌ Проблема — всі функції закривають одну й ту саму змінну `i`
const funcs = [];
for (var i = 0; i < 3; i++) {
  funcs.push(() => console.log(i));
}
funcs[0](); // 3  ← не 0!
funcs[1](); // 3
funcs[2](); // 3

// ✅ Рішення 1 — let (block-scoped, нова прив'язка на кожній ітерації)
const funcs2 = [];
for (let j = 0; j < 3; j++) {
  funcs2.push(() => console.log(j));
}
funcs2[0](); // 0
funcs2[1](); // 1
funcs2[2](); // 2

// ✅ Рішення 2 — IIFE (закриває над локальною копією)
const funcs3 = [];
for (var k = 0; k < 3; k++) {
  funcs3.push(((n) => () => console.log(n))(k));
}
funcs3[0](); // 0
```

## Практичні застосування

### 1. Приватний стан (module pattern)

```js
const BankAccount = (initialBalance) => {
  let balance = initialBalance; // private

  return {
    deposit(amount) {
      if (amount <= 0) throw new Error("Amount must be positive");
      balance += amount;
    },
    withdraw(amount) {
      if (amount > balance) throw new Error("Insufficient funds");
      balance -= amount;
    },
    getBalance() {
      return balance;
    },
  };
};

const account = BankAccount(100);
account.deposit(50);
account.withdraw(30);
console.log(account.getBalance()); // 120
```

### 2. Часткове застосування (Partial Application)

```js
function multiply(a, b) {
  return a * b;
}

function partial(fn, ...presetArgs) {
  return (...laterArgs) => fn(...presetArgs, ...laterArgs);
}

const double = partial(multiply, 2);
const triple = partial(multiply, 3);

console.log(double(5)); // 10
console.log(triple(5)); // 15
```

### 3. Мемоізація

```js
function memoize(fn) {
  const cache = new Map();

  return function (...args) {
    const key = JSON.stringify(args);
    if (cache.has(key)) {
      console.log("cache hit");
      return cache.get(key);
    }
    const result = fn.apply(this, args);
    cache.set(key, result);
    return result;
  };
}

const expensiveCalc = memoize((n) => {
  // simulate heavy computation
  return n * n;
});

console.log(expensiveCalc(4)); // 16      (computed)
console.log(expensiveCalc(4)); // 16      (cache hit)
console.log(expensiveCalc(5)); // 25      (computed)
```

### 4. Event listeners без витоків пам'яті

```js
// ❌ Замикання тримає великий об'єкт в пам'яті
function badSetup(element) {
  const hugeData = new Array(1_000_000).fill("x");
  element.addEventListener("click", () => {
    console.log(hugeData.length); // hugeData живе доки живе listener
  });
}

// ✅ Витягни тільки потрібне перед замиканням
function goodSetup(element) {
  const hugeData = new Array(1_000_000).fill("x");
  const length = hugeData.length; // ← витягаємо лише потрібне
  element.addEventListener("click", () => {
    console.log(length); // hugeData може бути зібраний GC
  });
}
```

## Підсумок

| Концепт | Суть |
|---|---|
| Замикання | Функція + її лексичне оточення |
| Scope chain | Де JS шукає змінні (від inner до global) |
| `let` в циклі | Нова прив'язка на кожній ітерації |
| Module pattern | Приватний стан через замикання |
| Memoize | Кеш через замикання над Map |
