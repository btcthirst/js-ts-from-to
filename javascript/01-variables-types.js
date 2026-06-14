// ─── Variables & Types ───────────────────────────────────────────────────────

// var  → function-scoped, hoisted (declaration only), re-declarable
// let  → block-scoped, not hoisted into TDZ, re-assignable
// const → block-scoped, must be initialised, reference is immutable

var x = 1;
var x = 2; // ok — no error

let y = 1;
// let y = 2; // SyntaxError: already declared

const OBJ = { a: 1 };
OBJ.a = 99; // ok — mutating the object is fine
// OBJ = {};  // TypeError — can't rebind the const

// ─── Primitive Types ─────────────────────────────────────────────────────────

const num = 42;            // number
const big = 9007199254740993n; // bigint (suffix n)
const str = "hello";      // string
const bool = true;        // boolean
const nothing = null;     // null  — intentional absence
const undef = undefined;  // undefined — uninitialised
const sym = Symbol("id"); // symbol — unique identifier

// typeof gotchas
console.log(typeof null);        // "object"  ← known language bug
console.log(typeof undefined);   // "undefined"
console.log(typeof function(){}); // "function"
console.log(typeof []);          // "object"  ← use Array.isArray()

// ─── Type Coercion ───────────────────────────────────────────────────────────

// == performs type coercion; === does not
console.log(0 == false);   // true  ← coercion
console.log(0 === false);  // false ← strict: different types
console.log("" == false);  // true
console.log(null == undefined); // true
console.log(null === undefined); // false

// Falsy values: false, 0, -0, 0n, "", null, undefined, NaN
// Everything else is truthy (including "0", [], {})
console.log(Boolean("0")); // true
console.log(Boolean([]));  // true

// ─── Type Conversion ─────────────────────────────────────────────────────────

Number("42");    // 42
Number("");      // 0
Number(null);    // 0
Number(undefined); // NaN
Number(true);    // 1

String(42);      // "42"
String(null);    // "null"

parseInt("42px", 10); // 42  — always pass radix!
parseFloat("3.14abc"); // 3.14

// ─── Nullish & Optional ──────────────────────────────────────────────────────

const user = null;

// Nullish coalescing — falls back only on null/undefined (not 0, "")
const name = user ?? "Anonymous";

// Optional chaining — short-circuits to undefined instead of throwing
const city = user?.address?.city;

// Logical assignment
let a = null;
a ??= "default"; // assigns only if a is null/undefined

let b = 0;
b ||= 42;  // assigns because 0 is falsy
b &&= 99;  // assigns because b is now truthy

console.log(a, b); // "default", 99

// ─── Checking Types ──────────────────────────────────────────────────────────

const arr = [1, 2, 3];
console.log(Array.isArray(arr));        // true
console.log(arr instanceof Array);      // true
console.log(Object.prototype.toString.call(arr)); // "[object Array]"
