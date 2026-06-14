# Vue 3

## Файли

| Файл | Теми |
|---|---|
| [01-composition-api.ts](./01-composition-api.ts) | `ref`, `reactive`, `computed`, `watch`, `composables` |
| [reactivity.md](./reactivity.md) | Реактивність в деталях, `toRef`, `toRefs`, пітфали |

## Версія

Vue 3.4+ з Composition API і `<script setup>`

## Структура SFC

```vue
<script setup lang="ts">
// логіка компонента (Composition API)
</script>

<template>
  <!-- шаблон -->
</template>

<style scoped>
/* стилі ізольовані для цього компонента */
</style>
```

## Ключові принципи

- `<script setup>` — рекомендований синтаксис; all top-level bindings auto-exposed to template
- `ref()` для примітивів, `reactive()` для об'єктів (хоча `ref()` теж ок для об'єктів)
- `computed()` — lazy, кешується; використовуй замість методів для дорогих обчислень
- Виноси логіку в composables (`use*` функції) — аналог React custom hooks
