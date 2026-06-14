// ─── Async JavaScript ────────────────────────────────────────────────────────
// Run: node 04-async.js

// ── 1. Callbacks (legacy pattern) ────────────────────────────────────────────

function fetchData(id, callback) {
  setTimeout(() => {
    if (id <= 0) {
      callback(new Error("Invalid id"), null);
    } else {
      callback(null, { id, name: "Alice" });
    }
  }, 100);
}

fetchData(1, (err, data) => {
  if (err) {
    console.error("Error:", err.message);
    return;
  }
  console.log("Callback result:", data);
});

// Callback hell — the reason Promises were invented
// fetchData(1, (err, user) => {
//   fetchData(user.id, (err, post) => {
//     fetchData(post.id, (err, comment) => { ... })
//   })
// })

// ── 2. Promises ───────────────────────────────────────────────────────────────

function fetchUser(id) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (id <= 0) {
        reject(new Error("Invalid id"));
      } else {
        resolve({ id, name: "Alice" });
      }
    }, 100);
  });
}

fetchUser(1)
  .then((user) => {
    console.log("Promise result:", user);
    return user.name.toUpperCase(); // value passed to next .then
  })
  .then((upperName) => console.log("Chained:", upperName))
  .catch((err) => console.error("Caught:", err.message))
  .finally(() => console.log("Promise settled"));

// ── 3. async / await ─────────────────────────────────────────────────────────

// async function always returns a Promise
async function loadUser(id) {
  const user = await fetchUser(id); // unwraps the Promise
  return user;
}

// Top-level await requires ES modules (.mjs) or a wrapper
(async () => {
  try {
    const user = await loadUser(1);
    console.log("Async/await result:", user);
  } catch (err) {
    console.error("Async error:", err.message);
  }
})();

// Error handling — try/catch vs .catch()
async function safeLoad(id) {
  try {
    return await loadUser(id);
  } catch (err) {
    console.error("safeLoad error:", err.message);
    return null;
  }
}

// ── 4. Promise combinators ────────────────────────────────────────────────────

const p1 = fetchUser(1);
const p2 = fetchUser(2);
const p3 = fetchUser(3);

// all — resolves when ALL resolve; rejects on first rejection
Promise.all([p1, p2, p3])
  .then((users) => console.log("all:", users.length, "users"))
  .catch((err) => console.error("all failed:", err.message));

// allSettled — waits for ALL, never rejects; returns status + value/reason
Promise.allSettled([fetchUser(1), fetchUser(-1)]).then((results) => {
  results.forEach((r) => {
    if (r.status === "fulfilled") console.log("ok:", r.value);
    else console.log("err:", r.reason.message);
  });
});

// race — resolves/rejects with the first settled promise
const timeout = new Promise((_, reject) =>
  setTimeout(() => reject(new Error("Timeout")), 500)
);
Promise.race([fetchUser(1), timeout])
  .then((user) => console.log("race winner:", user))
  .catch((err) => console.error("race error:", err.message));

// any — resolves with FIRST fulfilled; rejects only if ALL reject (AggregateError)
Promise.any([fetchUser(-1), fetchUser(2)])
  .then((user) => console.log("any:", user))
  .catch((err) => console.error("any (all rejected):", err.message));

// ── 5. Sequential vs Parallel ────────────────────────────────────────────────

async function sequential() {
  const a = await fetchUser(1); // waits ~100ms
  const b = await fetchUser(2); // waits another ~100ms → total ~200ms
  return [a, b];
}

async function parallel() {
  const [a, b] = await Promise.all([fetchUser(1), fetchUser(2)]); // ~100ms total
  return [a, b];
}

// ── 6. Async iteration ───────────────────────────────────────────────────────

async function* generateUsers(ids) {
  for (const id of ids) {
    yield await fetchUser(id);
  }
}

(async () => {
  for await (const user of generateUsers([1, 2, 3])) {
    console.log("streamed user:", user.name);
  }
})();
