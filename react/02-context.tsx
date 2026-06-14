// ─── Context API ─────────────────────────────────────────────────────────────
// Pattern: always wrap context in a custom hook with a null check guard.

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  type ReactNode,
  type FC,
} from "react";

// ── 1. Typed Context with null-guard hook ────────────────────────────────────

interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: "user" | "admin";
}

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

// Use null as default — the guard hook will enforce Provider usage
const AuthContext = createContext<AuthContextValue | null>(null);

// Custom hook — throws if used outside of AuthProvider
function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within <AuthProvider>");
  }
  return ctx;
}

// Provider component
const AuthProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);

  const login = useCallback(async (email: string, _password: string) => {
    // Replace with real API call
    const mockUser: AuthUser = {
      id: 1,
      name: email.split("@")[0],
      email,
      role: "user",
    };
    setUser(mockUser);
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  // Memoize the context value to prevent unnecessary re-renders
  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: user !== null,
      login,
      logout,
    }),
    [user, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// ── 2. Splitting Context to avoid unnecessary re-renders ────────────────────

// Split state and dispatch into separate contexts:
// - Consumers that only dispatch won't re-render when state changes
// - Consumers that only read state won't re-render when dispatch identity changes

type Theme = "light" | "dark" | "system";

const ThemeStateContext = createContext<Theme | null>(null);
const ThemeDispatchContext = createContext<((theme: Theme) => void) | null>(null);

function useTheme(): Theme {
  const ctx = useContext(ThemeStateContext);
  if (ctx === null) throw new Error("useTheme must be used within <ThemeProvider>");
  return ctx;
}

function useSetTheme(): (theme: Theme) => void {
  const ctx = useContext(ThemeDispatchContext);
  if (!ctx) throw new Error("useSetTheme must be used within <ThemeProvider>");
  return ctx;
}

const ThemeProvider: FC<{ children: ReactNode; defaultTheme?: Theme }> = ({
  children,
  defaultTheme = "system",
}) => {
  const [theme, setTheme] = useState<Theme>(defaultTheme);

  return (
    <ThemeStateContext.Provider value={theme}>
      <ThemeDispatchContext.Provider value={setTheme}>
        {children}
      </ThemeDispatchContext.Provider>
    </ThemeStateContext.Provider>
  );
};

// ── 3. Generic context factory ────────────────────────────────────────────────

// Eliminates boilerplate when creating many contexts
function createStrictContext<T>(errorMessage?: string) {
  const Context = createContext<T | null>(null);

  function useStrictContext(): T {
    const value = useContext(Context);
    if (value === null) {
      throw new Error(errorMessage ?? "Context used outside of its Provider");
    }
    return value;
  }

  return [Context, useStrictContext] as const;
}

// Usage:
interface CartContextValue {
  items: Array<{ id: number; qty: number }>;
  addItem: (id: number) => void;
}

const [CartContext, useCartContext] = createStrictContext<CartContextValue>(
  "useCartContext must be used within <CartProvider>"
);

const CartProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<Array<{ id: number; qty: number }>>([]);

  const addItem = useCallback((id: number) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.id === id);
      if (existing) {
        return prev.map((i) => (i.id === id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { id, qty: 1 }];
    });
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({ items, addItem }),
    [items, addItem]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

// ── Usage Example ──────────────────────────────────────────────────────────

function App() {
  return (
    <AuthProvider>
      <ThemeProvider defaultTheme="dark">
        <CartProvider>
          <MainLayout />
        </CartProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}

function MainLayout() {
  const { user, isAuthenticated, logout } = useAuth();
  const theme = useTheme();
  const setTheme = useSetTheme();
  const { items } = useCartContext();

  if (!isAuthenticated) {
    return <LoginForm />;
  }

  return (
    <div data-theme={theme}>
      <p>Welcome, {user?.name}</p>
      <p>Cart items: {items.length}</p>
      <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
        Toggle theme
      </button>
      <button onClick={logout}>Logout</button>
    </div>
  );
}

function LoginForm() {
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    await login(data.get("email") as string, data.get("password") as string);
  };

  return (
    <form onSubmit={handleSubmit}>
      <input name="email" type="email" required />
      <input name="password" type="password" required />
      <button type="submit">Login</button>
    </form>
  );
}

export {
  AuthProvider,
  useAuth,
  ThemeProvider,
  useTheme,
  useSetTheme,
  CartProvider,
  useCartContext,
  createStrictContext,
  App,
};
