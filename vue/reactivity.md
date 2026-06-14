# Vue Reactivity / Реактивність Vue 3

## Як це працює

Vue 3 використовує **Proxy** для відстеження залежностей. Коли реактивне значення читається — Vue запам'ятовує «хто читав». Коли значення змінюється — сповіщає всіх підписників.

```
[reactive / ref]
     ↓ (читання у computed / watchEffect / template)
  [Відстеження залежності]
     ↓ (зміна значення)
  [Повідомлення підписників]
     ↓
  [Ре-рендер / перерахунок]
```

---

## ref vs reactive — детально

```ts
// ref — завжди обгортає у { value }
const n = ref(42);
n.value = 43; // ✅ реактивно

// reactive — Proxy навколо об'єкта
const obj = reactive({ count: 0 });
obj.count = 1; // ✅ реактивно

// ⚠️ Деструктуризація reactive — ЛАМАЄ реактивність
const { count } = reactive({ count: 0 });
// count — звичайне число, не реактивне

// ✅ Безпечна деструктуризація через toRefs
const state = reactive({ count: 0, name: "Alice" });
const { count, name } = toRefs(state);
count.value = 1; // ✅ реактивно
```

---

## Пітфали реактивності

### 1. Заміна reactive об'єкта — втрата реактивності

```ts
// ❌ Заміна всього об'єкта — шаблон більше не відстежує
let state = reactive({ count: 0 });
state = reactive({ count: 1 }); // стара reference мертва

// ✅ Оновлюй поля, а не весь об'єкт
const state = reactive({ count: 0 });
state.count = 1; // ok

// ✅ Або використовуй ref для можливої заміни
const state = ref({ count: 0 });
state.value = { count: 1 }; // ok
```

### 2. Нові властивості в reactive

```ts
const obj = reactive<Record<string, number>>({});

// ✅ В Vue 3 (Proxy) нові властивості РЕАКТИВНІ автоматично
obj.newProp = 42; // ok — Vue відстежує додавання

// (У Vue 2 потрібно було Vue.set(obj, 'newProp', 42))
```

### 3. Масиви в reactive

```ts
const list = reactive<number[]>([]);

// ✅ Мутації відстежуються
list.push(1);
list.splice(0, 1);
list[0] = 99;

// ⚠️ Заміна всього масиву — ламає зв'язок з реактивним проксі
// list = [1, 2, 3]; // Помилка TypeScript (const) і втрата реактивності
```

---

## watch vs watchEffect

```ts
// watch — явне джерело; lazy (не запускається при старті)
watch(count, (newVal, oldVal) => {
  // викликається ПІСЛЯ зміни count
});

// watch — з immediate (запускається одразу)
watch(count, handler, { immediate: true });

// watchEffect — автоматичне відстеження; запускається одразу
watchEffect(() => {
  // читає count → автоматично підписується
  document.title = `Count: ${count.value}`;
});

// Коли що:
// watchEffect — побічні ефекти що залежать від кількох джерел
// watch — потрібен oldVal, треба lazy, чи один конкретний source
```

---

## computed — кешування

```ts
const items = ref([1, 2, 3, 4, 5]);
const query = ref("");

// ✅ computed — обчислюється лише коли items або query змінились
const filtered = computed(() =>
  items.value.filter((i) => String(i).includes(query.value))
);

// ❌ Метод — викликається при КОЖНОМУ ре-рендері
function filteredMethod() {
  return items.value.filter((i) => String(i).includes(query.value));
}
```

---

## Передача реактивних значень у composables

```ts
// ✅ Передавай ref або getter — composable може відстежувати зміни
const url = ref("/api/users");
const { data } = useFetch(url); // useFetch watch(url, fetch)

url.value = "/api/posts"; // автоматично ре-фетчить ✅

// ❌ Передача .value — composable отримує статичний рядок
const { data: data2 } = useFetch(url.value); // "/api/users" — не реактивно
```

### MaybeRef pattern

```ts
import { type MaybeRef, isRef, ref } from "vue";

function useTitle(title: MaybeRef<string>): void {
  // Нормалізуємо вхід — завжди Ref
  const titleRef = isRef(title) ? title : ref(title);

  watchEffect(() => {
    document.title = titleRef.value;
  });
}

useTitle("Static title");           // ok
useTitle(ref("Reactive title"));    // ok
```

---

## Шпаргалка

| | `ref` | `reactive` |
|---|---|---|
| Примітиви | ✅ | ❌ |
| Об'єкти | ✅ | ✅ |
| Деструктуризація | ✅ (безпечно) | ⚠️ (потрібен `toRefs`) |
| Заміна | ✅ `.value = ...` | ❌ (ламає proxy) |
| В шаблоні | auto-unwrap | auto-unwrap |
| Нові поля | n/a | ✅ (Vue 3 Proxy) |
