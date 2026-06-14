// ─── Generics ────────────────────────────────────────────────────────────────
// Run: npx ts-node 03-generics.ts

// ── Generic Function ─────────────────────────────────────────────────────────

// Without generics we'd use `any` and lose type safety
function identity<T>(value: T): T {
  return value;
}

const num = identity(42);       // inferred: number
const str = identity("hello");  // inferred: string
const explicit = identity<boolean>(true);

// ── Generic with Array ────────────────────────────────────────────────────────

function first<T>(arr: T[]): T | undefined {
  return arr[0];
}

function last<T>(arr: T[]): T | undefined {
  return arr[arr.length - 1];
}

console.log(first([1, 2, 3]));   // 1
console.log(last(["a", "b"]));   // "b"
console.log(first([]));          // undefined

// ── Multiple Type Parameters ──────────────────────────────────────────────────

function zip<A, B>(as: A[], bs: B[]): [A, B][] {
  const len = Math.min(as.length, bs.length);
  return Array.from({ length: len }, (_, i) => [as[i], bs[i]]);
}

console.log(zip([1, 2, 3], ["a", "b", "c"]));
// [[1, "a"], [2, "b"], [3, "c"]]

// ── Generic Interfaces & Types ────────────────────────────────────────────────

interface Box<T> {
  value: T;
  map<U>(fn: (value: T) => U): Box<U>;
}

type Result<T, E = Error> =
  | { ok: true; value: T }
  | { ok: false; error: E };

function divide(a: number, b: number): Result<number> {
  if (b === 0) return { ok: false, error: new Error("Division by zero") };
  return { ok: true, value: a / b };
}

const r = divide(10, 2);
if (r.ok) {
  console.log("Result:", r.value);  // 5
} else {
  console.error("Error:", r.error.message);
}

// ── Constraints (extends) ─────────────────────────────────────────────────────

// Constrain T to types that have a `length` property
function longest<T extends { length: number }>(a: T, b: T): T {
  return a.length >= b.length ? a : b;
}

console.log(longest("hello", "hi"));       // "hello"
console.log(longest([1, 2, 3], [1, 2]));   // [1, 2, 3]
// longest(10, 20); // Error: number has no length

// ── keyof constraint ─────────────────────────────────────────────────────────

// K must be a key of T — ensures type-safe property access
function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

const user = { name: "Alice", age: 30, active: true };
const n = getProperty(user, "name");   // type: string
const a = getProperty(user, "age");    // type: number
// getProperty(user, "foo"); // Error: "foo" not in keyof user

// ── Generic Classes ───────────────────────────────────────────────────────────

class Stack<T> {
  private items: T[] = [];

  push(item: T): void {
    this.items.push(item);
  }

  pop(): T | undefined {
    return this.items.pop();
  }

  peek(): T | undefined {
    return this.items[this.items.length - 1];
  }

  get size(): number {
    return this.items.length;
  }

  isEmpty(): boolean {
    return this.items.length === 0;
  }
}

const numStack = new Stack<number>();
numStack.push(1);
numStack.push(2);
numStack.push(3);
console.log(numStack.pop());  // 3
console.log(numStack.peek()); // 2
console.log(numStack.size);   // 2

// ── Conditional Types ─────────────────────────────────────────────────────────

// T extends U ? TrueType : FalseType
type IsString<T> = T extends string ? true : false;
type A = IsString<string>;  // true
type B = IsString<number>;  // false

// infer — extract a type from a conditional
type ReturnType2<T> = T extends (...args: never[]) => infer R ? R : never;

type FnReturn = ReturnType2<(x: number) => string>; // string

// UnwrapPromise
type Awaited2<T> = T extends Promise<infer U> ? Awaited2<U> : T;

type Resolved = Awaited2<Promise<Promise<number>>>; // number

// ── Distributive Conditional Types ───────────────────────────────────────────

// Applied to union → distributes over each member
type NonNullable2<T> = T extends null | undefined ? never : T;

type Clean = NonNullable2<string | null | undefined | number>;
// = string | number

// ── Generic Utility: deepReadonly ────────────────────────────────────────────

type DeepReadonly<T> = {
  readonly [K in keyof T]: T[K] extends object ? DeepReadonly<T[K]> : T[K];
};

interface Config {
  server: { host: string; port: number };
  debug: boolean;
}

const config: DeepReadonly<Config> = {
  server: { host: "localhost", port: 3000 },
  debug: false,
};
// config.server.port = 4000; // Error: readonly
console.log(config.server.host);
