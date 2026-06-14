// ─── Basic Types ─────────────────────────────────────────────────────────────
// Run: npx ts-node 01-basic-types.ts

// ── Primitives ────────────────────────────────────────────────────────────────

const age: number = 30;
const name: string = "Alice";
const active: boolean = true;
const nothing: null = null;
const undef: undefined = undefined;
const id: symbol = Symbol("id");
const big: bigint = 9007199254740993n;

// Type inference — TS infers the type, annotation is redundant here
const inferred = 42; // type: number

// ── Arrays ────────────────────────────────────────────────────────────────────

const nums: number[] = [1, 2, 3];
const strs: Array<string> = ["a", "b"]; // generic syntax — equivalent

// Readonly array — cannot push/pop/mutate
const frozen: ReadonlyArray<number> = [1, 2, 3];
// frozen.push(4); // Error

// ── Tuple ─────────────────────────────────────────────────────────────────────

// Fixed-length array with specific types at each position
type Point = [number, number];
const origin: Point = [0, 0];

type Entry = [string, number];
const [key, value]: Entry = ["score", 100];

// Optional tuple element
type WithOptional = [string, number?];
const a: WithOptional = ["hello"];     // ok
const b: WithOptional = ["hello", 42]; // ok

// Rest in tuple
type StringThenNumbers = [string, ...number[]];
const c: StringThenNumbers = ["prefix", 1, 2, 3];

// ── Enum ──────────────────────────────────────────────────────────────────────

// Numeric enum (default — values 0, 1, 2…)
enum Direction {
  Up,
  Down,
  Left,
  Right,
}
const dir: Direction = Direction.Up;
console.log(dir);              // 0
console.log(Direction[0]);     // "Up" — reverse mapping

// String enum — preferred; no reverse mapping, clearer at runtime
enum Status {
  Active = "ACTIVE",
  Inactive = "INACTIVE",
  Pending = "PENDING",
}
const status: Status = Status.Active;
console.log(status); // "ACTIVE"

// Const enum — inlined at compile time (no runtime object)
const enum Color {
  Red = "RED",
  Green = "GREEN",
  Blue = "BLUE",
}
const c2: Color = Color.Red; // compiled to: const c2 = "RED"

// ── Union ─────────────────────────────────────────────────────────────────────

type StringOrNumber = string | number;

function format(value: StringOrNumber): string {
  if (typeof value === "string") {
    return value.toUpperCase(); // narrowed to string
  }
  return value.toFixed(2); // narrowed to number
}

console.log(format("hello")); // "HELLO"
console.log(format(3.14));    // "3.14"

// ── Literal Types ─────────────────────────────────────────────────────────────

type Direction2 = "north" | "south" | "east" | "west";
type DiceRoll = 1 | 2 | 3 | 4 | 5 | 6;

function move(direction: Direction2, steps: number): void {
  console.log(`Moving ${steps} steps ${direction}`);
}

move("north", 3);
// move("up", 3); // Error: "up" not assignable to Direction2

// ── unknown vs any ───────────────────────────────────────────────────────────

// unknown — type-safe alternative to any; must narrow before use
function processInput(input: unknown): string {
  if (typeof input === "string") return input.toUpperCase();
  if (typeof input === "number") return input.toString();
  if (Array.isArray(input)) return input.join(", ");
  return String(input);
}

// any — opts out of type checking; avoid unless necessary
function legacy(value: any): void {
  value.anything(); // no error — dangerous
}

// ── never ────────────────────────────────────────────────────────────────────

// never — value that never occurs (exhaustive checks, infinite loops, throws)
function assertNever(value: never): never {
  throw new Error(`Unhandled case: ${JSON.stringify(value)}`);
}

type Shape = { kind: "circle"; radius: number } | { kind: "square"; side: number };

function area(shape: Shape): number {
  switch (shape.kind) {
    case "circle":
      return Math.PI * shape.radius ** 2;
    case "square":
      return shape.side ** 2;
    default:
      return assertNever(shape); // compile error if a case is missing
  }
}

console.log(area({ kind: "circle", radius: 5 }).toFixed(2));  // 78.54
console.log(area({ kind: "square", side: 4 }));               // 16

// ── void ─────────────────────────────────────────────────────────────────────

// void — function returns nothing (undefined)
function log(msg: string): void {
  console.log(msg);
}

// ── Type Assertions ──────────────────────────────────────────────────────────

// Use sparingly — you're telling TS "I know better"
const input = document.getElementById("username") as HTMLInputElement;
// input.value; // now typed as string

// Double assertion — escape hatch when types don't overlap (avoid)
const forceTyped = "hello" as unknown as number;

// Non-null assertion — tells TS the value is not null/undefined
function getLength(str: string | null): number {
  return str!.length; // risky if str is actually null
}
