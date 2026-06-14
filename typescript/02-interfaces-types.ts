// ─── Interfaces & Type Aliases ───────────────────────────────────────────────
// Run: npx ts-node 02-interfaces-types.ts

// ── interface ─────────────────────────────────────────────────────────────────

interface User {
  readonly id: number;    // immutable after creation
  name: string;
  email: string;
  age?: number;           // optional property
}

const user: User = { id: 1, name: "Alice", email: "alice@example.com" };
// user.id = 2; // Error: readonly

// ── type alias ───────────────────────────────────────────────────────────────

type Point = { x: number; y: number };
type ID = string | number;          // union — interface can't do this
type Pair<T> = [T, T];              // tuple — interface can't do this
type Nullable<T> = T | null;

// ── interface vs type — key differences ─────────────────────────────────────
//
// interface:
//   ✅ extends (cleaner inheritance)
//   ✅ declaration merging (can be re-opened)
//   ✅ implements (for classes)
//   ❌ cannot represent union/intersection/mapped/conditional types
//
// type:
//   ✅ union, intersection, mapped, conditional, template literals
//   ✅ more flexible
//   ❌ no declaration merging
//
// Rule of thumb: prefer `interface` for object shapes, `type` for everything else

// ── Extension ─────────────────────────────────────────────────────────────────

// interface extends interface
interface Admin extends User {
  permissions: string[];
}

// interface extends multiple interfaces
interface SuperAdmin extends User, Admin {
  superPower: string;
}

// type intersection (equivalent to extends for objects)
type AdminType = User & { permissions: string[] };

const admin: Admin = {
  id: 2,
  name: "Bob",
  email: "bob@example.com",
  permissions: ["read", "write"],
};

// ── Declaration Merging (interface only) ─────────────────────────────────────

// Re-declaring the same interface MERGES the definitions (useful for augmenting libs)
interface Window {
  myCustomProperty: string;
}
// Now Window has all original properties PLUS myCustomProperty

// ── Implements ────────────────────────────────────────────────────────────────

interface Serializable {
  serialize(): string;
  deserialize(data: string): void;
}

interface Loggable {
  log(message: string): void;
}

// A class can implement multiple interfaces
class UserService implements Serializable, Loggable {
  private users: User[] = [];

  serialize(): string {
    return JSON.stringify(this.users);
  }

  deserialize(data: string): void {
    this.users = JSON.parse(data) as User[];
  }

  log(message: string): void {
    console.log(`[UserService] ${message}`);
  }

  addUser(user: User): void {
    this.users.push(user);
    this.log(`Added user: ${user.name}`);
  }
}

const service = new UserService();
service.addUser(user);
console.log(service.serialize());

// ── Index Signatures ─────────────────────────────────────────────────────────

// When you don't know property names ahead of time
interface Dictionary<T> {
  [key: string]: T;
}

const scores: Dictionary<number> = { alice: 95, bob: 87 };
scores.charlie = 72; // ok

// ── Callable & Constructable ──────────────────────────────────────────────────

// Callable interface — defines a call signature
interface Formatter {
  (value: string): string;
  locale: string; // functions are objects; they can have properties
}

// Constructable interface
interface ClockConstructor {
  new (hour: number, minute: number): ClockInterface;
}
interface ClockInterface {
  tick(): string;
}

// ── Discriminated Unions ──────────────────────────────────────────────────────

// Tag each variant with a literal type for exhaustive narrowing
type NetworkIdle    = { status: "idle" };
type NetworkLoading = { status: "loading"; progress: number };
type NetworkSuccess = { status: "success"; data: unknown };
type NetworkError   = { status: "error"; message: string };

type NetworkState = NetworkIdle | NetworkLoading | NetworkSuccess | NetworkError;

function renderState(state: NetworkState): string {
  switch (state.status) {
    case "idle":
      return "Idle";
    case "loading":
      return `Loading... ${state.progress}%`;
    case "success":
      return `Data: ${JSON.stringify(state.data)}`;
    case "error":
      return `Error: ${state.message}`;
  }
}

console.log(renderState({ status: "loading", progress: 42 }));
console.log(renderState({ status: "error", message: "Not found" }));

// ── Function Signatures in Types ──────────────────────────────────────────────

type MathFn = (a: number, b: number) => number;

const add: MathFn = (a, b) => a + b;
const sub: MathFn = (a, b) => a - b;

// Overloads — same function, different signatures
function format(value: string): string;
function format(value: number, decimals?: number): string;
function format(value: string | number, decimals = 2): string {
  if (typeof value === "string") return value.trim();
  return value.toFixed(decimals);
}

console.log(format("  hello  ")); // "hello"
console.log(format(3.14159, 3)); // "3.142"
