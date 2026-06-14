// ─── Functions ───────────────────────────────────────────────────────────────

// ── Declaration vs Expression ────────────────────────────────────────────────

// Hoisted — can be called before the line it's defined on
function greet(name) {
  return `Hello, ${name}!`;
}

// Not hoisted — only the variable declaration is hoisted
const greetExpr = function (name) {
  return `Hello, ${name}!`;
};

// ── Arrow Functions ──────────────────────────────────────────────────────────

// Concise syntax; does NOT have own `this`, `arguments`, or `prototype`
const add = (a, b) => a + b;             // implicit return
const double = n => n * 2;               // single param — parens optional
const noop = () => {};                   // no params — parens required
const getObj = () => ({ key: "value" }); // return object literal — wrap in ()

// `this` inside arrow = `this` of the enclosing scope at DEFINITION time
class Timer {
  seconds = 0;
  start() {
    setInterval(() => {
      this.seconds++; // `this` correctly refers to Timer instance
    }, 1000);
  }
}

// ── Default Parameters ───────────────────────────────────────────────────────

function createUser(name, role = "user", active = true) {
  return { name, role, active };
}
createUser("Alice");             // { name: 'Alice', role: 'user', active: true }
createUser("Bob", "admin");      // { name: 'Bob', role: 'admin', active: true }

// ── Rest & Spread ────────────────────────────────────────────────────────────

// rest — collects remaining arguments into an array (must be last)
function sum(...numbers) {
  return numbers.reduce((acc, n) => acc + n, 0);
}
console.log(sum(1, 2, 3, 4)); // 10

// spread — expands an iterable into individual elements
const nums = [1, 2, 3];
console.log(Math.max(...nums)); // 3
const copy = [...nums, 4, 5];   // [1, 2, 3, 4, 5]

// ── IIFE (Immediately Invoked Function Expression) ───────────────────────────

// Encapsulates code; prevents polluting global scope
const result = (function () {
  const secret = 42;
  return secret * 2;
})();
console.log(result); // 84

// ── Higher-Order Functions ───────────────────────────────────────────────────

// Functions that take or return other functions
function multiplier(factor) {
  return (n) => n * factor; // returns a function
}
const triple = multiplier(3);
console.log(triple(5)); // 15

// ── arguments object (legacy) ────────────────────────────────────────────────

// Only available in regular functions (not arrow functions)
function legacy() {
  console.log(arguments); // Arguments [1, 2, 3]
}
legacy(1, 2, 3);

// ── Function Properties ───────────────────────────────────────────────────────

function named() {}
console.log(named.name);   // "named"
console.log(named.length); // 0 — number of declared params (not rest)

function withParams(a, b, c = 1) {}
console.log(withParams.length); // 2 — default params not counted

// ── Recursion ────────────────────────────────────────────────────────────────

function factorial(n) {
  if (n <= 1) return 1;
  return n * factorial(n - 1);
}
console.log(factorial(5)); // 120
