# React Patterns / Патерни React

## 1. Custom Hooks — виноси логіку, не JSX

Найважливіший патерн. Компонент — лише відображення, хук — логіка.

```tsx
// ✅ Логіка в хуку, компонент чистий
function usePasswordStrength(password: string) {
  return useMemo(() => {
    const checks = {
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      number: /\d/.test(password),
      special: /[^a-zA-Z0-9]/.test(password),
    };
    const score = Object.values(checks).filter(Boolean).length;
    return { checks, score, level: ["weak", "fair", "good", "strong"][score - 1] ?? "empty" };
  }, [password]);
}

function PasswordInput() {
  const [password, setPassword] = useState("");
  const { score, level } = usePasswordStrength(password);

  return (
    <div>
      <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" />
      <span>Strength: {level} ({score}/4)</span>
    </div>
  );
}
```

---

## 2. Compound Components

Компоненти, що неявно діляться станом через Context. Виглядають як HTML-елементи.

```tsx
// Приклад: <Tabs> + <Tabs.List> + <Tabs.Panel>

interface TabsContextValue {
  active: string;
  setActive: (id: string) => void;
}

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabs() {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error("Must be used inside <Tabs>");
  return ctx;
}

function Tabs({ defaultTab, children }: { defaultTab: string; children: ReactNode }) {
  const [active, setActive] = useState(defaultTab);
  const value = useMemo(() => ({ active, setActive }), [active]);
  return <TabsContext.Provider value={value}>{children}</TabsContext.Provider>;
}

Tabs.List = function TabsList({ children }: { children: ReactNode }) {
  return <div role="tablist">{children}</div>;
};

Tabs.Tab = function Tab({ id, children }: { id: string; children: ReactNode }) {
  const { active, setActive } = useTabs();
  return (
    <button
      role="tab"
      aria-selected={active === id}
      onClick={() => setActive(id)}
    >
      {children}
    </button>
  );
};

Tabs.Panel = function TabPanel({ id, children }: { id: string; children: ReactNode }) {
  const { active } = useTabs();
  if (active !== id) return null;
  return <div role="tabpanel">{children}</div>;
};

// Використання:
function App() {
  return (
    <Tabs defaultTab="profile">
      <Tabs.List>
        <Tabs.Tab id="profile">Profile</Tabs.Tab>
        <Tabs.Tab id="settings">Settings</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel id="profile">Profile content</Tabs.Panel>
      <Tabs.Panel id="settings">Settings content</Tabs.Panel>
    </Tabs>
  );
}
```

---

## 3. Render Props

Компонент отримує функцію як prop і викликає її з внутрішнім станом.

```tsx
// Використовуй тільки коли кастомний хук не підходить
// (наприклад, коли потрібен JSX у конкретній позиції дерева)

interface RenderProps<T> {
  data: T;
  loading: boolean;
  error: Error | null;
}

interface DataFetcherProps<T> {
  url: string;
  render: (props: RenderProps<T | null>) => ReactNode;
}

function DataFetcher<T>({ url, render }: DataFetcherProps<T>) {
  const { data, loading, error } = useFetch<T>(url);
  return <>{render({ data, loading, error })}</>;
}

// Використання:
<DataFetcher<User[]>
  url="/api/users"
  render={({ data, loading, error }) => {
    if (loading) return <Spinner />;
    if (error) return <ErrorMessage message={error.message} />;
    return <UserList users={data ?? []} />;
  }}
/>
```

---

## 4. HOC (Higher-Order Component)

Функція, що приймає компонент і повертає новий компонент з доданим функціоналом.
**Сьогодні переважно замінені кастомними хуками**, але корисні для:
- Крос-різального функціоналу (логування, аналітика)
- Обгортання сторонніх компонентів

```tsx
function withErrorBoundaryAndLogging<P extends object>(
  Component: React.ComponentType<P>,
  displayName?: string
) {
  function Wrapped(props: P) {
    const componentName = displayName ?? Component.displayName ?? Component.name;

    useEffect(() => {
      console.log(`[mount] ${componentName}`);
      return () => console.log(`[unmount] ${componentName}`);
    }, []);

    return <Component {...props} />;
  }

  Wrapped.displayName = `withLogging(${displayName ?? Component.displayName ?? Component.name})`;
  return Wrapped;
}

const TrackedUserCard = withErrorBoundaryAndLogging(UserCard, "UserCard");
```

---

## 5. State Colocation

Тримай стан якомога ближче до того, де він використовується.

```tsx
// ❌ Піднімаємо стан вище ніж потрібно
function App() {
  const [inputValue, setInputValue] = useState(""); // ← ніхто крім Input не використовує

  return (
    <div>
      <Input value={inputValue} onChange={setInputValue} />
      <OtherComponent />  {/* ← зайвий ре-рендер при кожній зміні input */}
    </div>
  );
}

// ✅ Тримаємо стан в тому компоненті, де він потрібен
function SmartInput() {
  const [value, setValue] = useState(""); // ← локальний, не піднятий
  return <input value={value} onChange={(e) => setValue(e.target.value)} />;
}

function App() {
  return (
    <div>
      <SmartInput />
      <OtherComponent /> {/* ← не ре-рендериться при зміні input */}
    </div>
  );
}
```

---

## 6. Controlled vs Uncontrolled

```tsx
// Controlled — стан у React
function ControlledInput() {
  const [value, setValue] = useState("");
  return (
    <input
      value={value}
      onChange={(e) => setValue(e.target.value)}
    />
  );
}

// Uncontrolled — стан у DOM, зчитуємо через ref
function UncontrolledInput() {
  const ref = useRef<HTMLInputElement>(null);

  const handleSubmit = () => {
    console.log(ref.current?.value);
  };

  return (
    <>
      <input ref={ref} defaultValue="initial" />
      <button onClick={handleSubmit}>Submit</button>
    </>
  );
}

// Коли що?
// Controlled — коли потрібна валідація в реальному часі, умовний рендер на основі значення
// Uncontrolled — форми з багатьма полями (react-hook-form використовує цей підхід)
```

---

## Шпаргалка

| Патерн | Коли використовувати |
|---|---|
| Custom Hook | Завжди, коли є логіка в компоненті |
| Compound Components | API у стилі `<Select.Option>` зі спільним станом |
| Render Props | JSX потрібен у конкретній позиції, хук не підходить |
| HOC | Крос-різальний функціонал для сторонніх компонентів |
| State Colocation | Стан завжди — якнайнижче в дереві |
