// ─── Arrays & Objects ────────────────────────────────────────────────────────

// ── Destructuring ─────────────────────────────────────────────────────────────

// Array destructuring
const [first, second, ...rest] = [1, 2, 3, 4, 5];
console.log(first, second, rest); // 1 2 [3, 4, 5]

// Skip elements
const [, , third] = [10, 20, 30];
console.log(third); // 30

// Default values
const [a = 0, b = 0] = [1];
console.log(a, b); // 1 0

// Object destructuring
const user = { name: "Alice", age: 30, role: "admin" };
const { name, age, role } = user;

// Rename while destructuring
const { name: userName, age: userAge } = user;

// Nested + defaults
const { address: { city = "Unknown" } = {} } = {};
console.log(city); // "Unknown"

// Function parameter destructuring
function display({ name, age = 0 }) {
  return `${name} (${age})`;
}
console.log(display({ name: "Bob", age: 25 })); // "Bob (25)"

// ── Spread ───────────────────────────────────────────────────────────────────

// Clone array (shallow)
const original = [1, 2, 3];
const clone = [...original];

// Merge arrays
const merged = [...[1, 2], ...[3, 4]]; // [1, 2, 3, 4]

// Clone & extend object (shallow)
const base = { a: 1, b: 2 };
const extended = { ...base, c: 3, b: 99 }; // later key wins: b = 99

// ── Array Methods ─────────────────────────────────────────────────────────────

const numbers = [1, 2, 3, 4, 5];

// map — transform each element, returns NEW array
const doubled = numbers.map(n => n * 2); // [2, 4, 6, 8, 10]

// filter — keep elements that pass the test, returns NEW array
const evens = numbers.filter(n => n % 2 === 0); // [2, 4]

// reduce — fold array into single value
const sum = numbers.reduce((acc, n) => acc + n, 0); // 15

// find / findIndex — first match
const found = numbers.find(n => n > 3);      // 4
const idx   = numbers.findIndex(n => n > 3); // 3

// some / every
numbers.some(n => n > 4);  // true
numbers.every(n => n > 0); // true

// flat / flatMap
[[1, 2], [3, 4]].flat();            // [1, 2, 3, 4]
[1, 2, 3].flatMap(n => [n, n * 2]); // [1, 2, 2, 4, 3, 6]

// includes — uses SameValueZero (NaN-safe unlike indexOf)
[1, NaN].includes(NaN); // true
[1, NaN].indexOf(NaN);  // -1

// at — supports negative indices
numbers.at(-1); // 5

// sort mutates! default sort is lexicographic
[10, 9, 2].sort();           // [10, 2, 9]  ← strings!
[10, 9, 2].sort((a, b) => a - b); // [2, 9, 10] ← numeric

// ── Object Methods ───────────────────────────────────────────────────────────

const obj = { a: 1, b: 2, c: 3 };

Object.keys(obj);    // ["a", "b", "c"]
Object.values(obj);  // [1, 2, 3]
Object.entries(obj); // [["a", 1], ["b", 2], ["c", 3]]

// Reconstruct from entries
const doubled2 = Object.fromEntries(
  Object.entries(obj).map(([k, v]) => [k, v * 2])
); // { a: 2, b: 4, c: 6 }

// Shallow merge
const merged2 = Object.assign({}, base, { c: 3 });

// Freeze (shallow immutability)
const frozen = Object.freeze({ x: 1 });
frozen.x = 99; // silently fails (or throws in strict mode)

// ── Optional Chaining & Nullish ──────────────────────────────────────────────

const data = { user: { profile: { avatar: "img.png" } } };

const avatar = data?.user?.profile?.avatar;     // "img.png"
const missing = data?.org?.name;                // undefined (no throw)
const method = data?.user?.getName?.();         // undefined (method may not exist)
const item = data?.items?.[0];                  // undefined (array access)

const display2 = data?.user?.profile?.avatar ?? "default.png";

// ── Computed Property Names ──────────────────────────────────────────────────

const field = "email";
const record = {
  id: 1,
  [field]: "alice@example.com",      // key = "email"
  [`${field}_verified`]: true,        // key = "email_verified"
};
