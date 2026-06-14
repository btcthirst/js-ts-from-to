// ─── Vue 3 Composition API ────────────────────────────────────────────────────
// These are standalone composables / logic extracts.
// In a real .vue file they live inside <script setup lang="ts">

import {
  ref,
  reactive,
  computed,
  watch,
  watchEffect,
  onMounted,
  onUnmounted,
  readonly,
  toRef,
  toRefs,
  shallowRef,
  triggerRef,
  type Ref,
  type ComputedRef,
} from "vue";

// ── ref vs reactive ───────────────────────────────────────────────────────────

// ref — wraps any value; access/mutate via .value in script, auto-unwrapped in template
const count = ref(0);
count.value++;
console.log(count.value); // 1

// reactive — only for objects; proxy-based; no .value needed
const state = reactive({ count: 0, name: "Alice" });
state.count++;
console.log(state.count); // 1

// When to use which:
// ref  — primitives, when you need to reassign the whole value, composable return values
// reactive — object with many related fields; can lose reactivity if destructured

// ── computed ──────────────────────────────────────────────────────────────────

const firstName = ref("John");
const lastName = ref("Doe");

// Read-only computed
const fullName: ComputedRef<string> = computed(
  () => `${firstName.value} ${lastName.value}`
);

// Writable computed
const fullNameWritable = computed({
  get: () => `${firstName.value} ${lastName.value}`,
  set: (value: string) => {
    const [first, ...rest] = value.split(" ");
    firstName.value = first;
    lastName.value = rest.join(" ");
  },
});

fullNameWritable.value = "Jane Smith";
console.log(firstName.value); // "Jane"
console.log(lastName.value);  // "Smith"

// ── watch ─────────────────────────────────────────────────────────────────────

// watch — explicit source, lazy by default (doesn't run on creation)
watch(count, (newVal, oldVal) => {
  console.log(`count: ${oldVal} → ${newVal}`);
});

// Watch multiple sources
watch([firstName, lastName], ([newFirst, newLast], [oldFirst, oldLast]) => {
  console.log(`Name changed from ${oldFirst} ${oldLast} to ${newFirst} ${newLast}`);
});

// Watch reactive object — needs getter or deep:true
const user = reactive({ name: "Alice", address: { city: "Kyiv" } });

watch(
  () => user.address.city,  // getter — watches nested property
  (newCity) => console.log("City changed:", newCity)
);

// immediate: true — runs immediately on creation too
watch(
  () => user.name,
  (name) => console.log("User:", name),
  { immediate: true }
);

// watchEffect — auto-tracks all reactive dependencies read inside
watchEffect(() => {
  // Runs immediately, re-runs whenever count or firstName changes
  console.log(`${firstName.value} has clicked ${count.value} times`);
});

// ── Lifecycle hooks ───────────────────────────────────────────────────────────

// In <script setup> these are called directly (no Options API this.$... needed)
function setupLifecycle(): void {
  onMounted(() => {
    console.log("Component mounted — DOM is available");
  });

  onUnmounted(() => {
    console.log("Component unmounted — clean up listeners");
  });
}

// ── Composables ───────────────────────────────────────────────────────────────

// Composable = function that uses Composition API and can be reused across components

// useFetch — async data fetching composable
interface FetchState<T> {
  data: Ref<T | null>;
  loading: Ref<boolean>;
  error: Ref<Error | null>;
  refetch: () => Promise<void>;
}

function useFetch<T>(url: string | Ref<string>): FetchState<T> {
  const data = ref<T | null>(null) as Ref<T | null>;
  const loading = ref(false);
  const error = ref<Error | null>(null);

  async function fetchData(): Promise<void> {
    const resolvedUrl = typeof url === "string" ? url : url.value;
    loading.value = true;
    error.value = null;

    try {
      const res = await fetch(resolvedUrl);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      data.value = (await res.json()) as T;
    } catch (err) {
      error.value = err instanceof Error ? err : new Error(String(err));
    } finally {
      loading.value = false;
    }
  }

  // Re-fetch when url changes (only if url is a Ref)
  if (typeof url !== "string") {
    watch(url, fetchData, { immediate: true });
  } else {
    onMounted(fetchData);
  }

  return { data, loading, error, refetch: fetchData };
}

// useLocalStorage — reactive localStorage
function useLocalStorage<T>(key: string, defaultValue: T): Ref<T> {
  const stored = localStorage.getItem(key);
  const value = ref<T>(stored ? (JSON.parse(stored) as T) : defaultValue) as Ref<T>;

  watch(
    value,
    (newVal) => localStorage.setItem(key, JSON.stringify(newVal)),
    { deep: true }
  );

  return value;
}

// useEventListener — adds and cleans up event listeners
function useEventListener<K extends keyof WindowEventMap>(
  target: EventTarget,
  event: K,
  handler: (e: WindowEventMap[K]) => void
): void {
  onMounted(() => target.addEventListener(event, handler as EventListener));
  onUnmounted(() => target.removeEventListener(event, handler as EventListener));
}

// useMousePosition
function useMousePosition(): { x: Ref<number>; y: Ref<number> } {
  const x = ref(0);
  const y = ref(0);

  useEventListener(window, "mousemove", (e) => {
    x.value = e.clientX;
    y.value = e.clientY;
  });

  return { x, y };
}

// useCounter
interface UseCounterOptions {
  min?: number;
  max?: number;
  step?: number;
}

function useCounter(initial = 0, options: UseCounterOptions = {}) {
  const { min = -Infinity, max = Infinity, step = 1 } = options;
  const count = ref(initial);

  function increment(): void {
    count.value = Math.min(count.value + step, max);
  }

  function decrement(): void {
    count.value = Math.max(count.value - step, min);
  }

  function reset(): void {
    count.value = initial;
  }

  const isMin = computed(() => count.value <= min);
  const isMax = computed(() => count.value >= max);

  return { count: readonly(count), increment, decrement, reset, isMin, isMax };
}

// ── toRefs — destructure reactive without losing reactivity ──────────────────

function useProfile() {
  const profile = reactive({
    name: "Alice",
    bio: "Developer",
    followers: 0,
  });

  // toRefs converts each property to a Ref — safe to destructure
  return toRefs(profile);
}

// In component:
// const { name, bio, followers } = useProfile()
// name.value — still reactive ✅

// ── shallowRef — skip deep reactivity for large objects ──────────────────────

// Only the .value reassignment triggers updates, not nested mutations
const bigList = shallowRef<number[]>([]);

function addItem(item: number): void {
  bigList.value = [...bigList.value, item]; // reassign → triggers update
}

// If you must mutate in place:
function addItemMutate(item: number): void {
  bigList.value.push(item);
  triggerRef(bigList); // manually trigger update
}

export {
  useFetch,
  useLocalStorage,
  useEventListener,
  useMousePosition,
  useCounter,
  useProfile,
};
