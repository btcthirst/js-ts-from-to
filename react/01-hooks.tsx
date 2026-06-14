// ─── React Hooks ─────────────────────────────────────────────────────────────
// This file demonstrates hooks with TypeScript in isolation.
// In a real project these would be individual component files.

import {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
  useReducer,
  type Dispatch,
  type RefObject,
} from "react";

// ── useState ──────────────────────────────────────────────────────────────────

function Counter() {
  // Type is inferred from the initial value
  const [count, setCount] = useState(0);

  // Functional update — safe when new state depends on previous
  const increment = () => setCount((prev) => prev + 1);
  const decrement = () => setCount((prev) => prev - 1);
  const reset = () => setCount(0);

  return { count, increment, decrement, reset };
}

// Explicit type when initial value is null/undefined or a union
interface User {
  id: number;
  name: string;
}

function useUser() {
  const [user, setUser] = useState<User | null>(null);
  return { user, setUser };
}

// ── useReducer ────────────────────────────────────────────────────────────────

// Prefer useReducer over useState when:
// - Next state depends on previous in complex ways
// - Multiple sub-values update together
// - State transitions should be explicit and testable

type CartItem = { id: number; name: string; qty: number; price: number };

type CartAction =
  | { type: "ADD"; item: Omit<CartItem, "qty"> }
  | { type: "REMOVE"; id: number }
  | { type: "SET_QTY"; id: number; qty: number }
  | { type: "CLEAR" };

interface CartState {
  items: CartItem[];
}

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "ADD": {
      const existing = state.items.find((i) => i.id === action.item.id);
      if (existing) {
        return {
          items: state.items.map((i) =>
            i.id === action.item.id ? { ...i, qty: i.qty + 1 } : i
          ),
        };
      }
      return { items: [...state.items, { ...action.item, qty: 1 }] };
    }
    case "REMOVE":
      return { items: state.items.filter((i) => i.id !== action.id) };
    case "SET_QTY":
      return {
        items: state.items.map((i) =>
          i.id === action.id ? { ...i, qty: Math.max(0, action.qty) } : i
        ),
      };
    case "CLEAR":
      return { items: [] };
  }
}

function useCart(): { state: CartState; dispatch: Dispatch<CartAction>; total: number } {
  const [state, dispatch] = useReducer(cartReducer, { items: [] });

  const total = useMemo(
    () => state.items.reduce((sum, i) => sum + i.price * i.qty, 0),
    [state.items]
  );

  return { state, dispatch, total };
}

// ── useEffect ─────────────────────────────────────────────────────────────────

// Rule: every reactive value used inside useEffect MUST be in the dependency array

function useDocumentTitle(title: string): void {
  useEffect(() => {
    const prev = document.title;
    document.title = title;

    // Cleanup runs before next effect AND on unmount
    return () => {
      document.title = prev;
    };
  }, [title]); // re-run only when title changes
}

function useWindowSize(): { width: number; height: number } {
  const [size, setSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  useEffect(() => {
    function handleResize() {
      setSize({ width: window.innerWidth, height: window.innerHeight });
    }

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize); // cleanup
  }, []); // [] = run once on mount

  return size;
}

// ── useRef ────────────────────────────────────────────────────────────────────

// Two uses: 1) DOM reference  2) mutable value that doesn't trigger re-render

function useInputFocus(): RefObject<HTMLInputElement> {
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    ref.current?.focus();
  }, []);

  return ref;
}

function useInterval(callback: () => void, delayMs: number): void {
  // Store callback in ref so effect doesn't re-run when callback changes
  const savedCallback = useRef(callback);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    const id = setInterval(() => savedCallback.current(), delayMs);
    return () => clearInterval(id);
  }, [delayMs]);
}

// ── useCallback & useMemo ────────────────────────────────────────────────────

// useCallback — memoises a function reference
// useMemo — memoises a computed value

function useSearch<T>(
  items: T[],
  searchFn: (item: T, query: string) => boolean
): { query: string; setQuery: (q: string) => void; results: T[] } {
  const [query, setQuery] = useState("");

  // useMemo — recompute only when items or query change
  const results = useMemo(
    () => (query ? items.filter((item) => searchFn(item, query)) : items),
    [items, query, searchFn]
  );

  // useCallback — stable reference for setQuery (could be passed to child)
  const handleSetQuery = useCallback((q: string) => {
    setQuery(q.trim());
  }, []);

  return { query, setQuery: handleSetQuery, results };
}

// ── Custom Hooks ──────────────────────────────────────────────────────────────

// Extract component logic into reusable, testable units

interface FetchState<T> {
  data: T | null;
  loading: boolean;
  error: Error | null;
}

function useFetch<T>(url: string): FetchState<T> {
  const [state, setState] = useState<FetchState<T>>({
    data: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    let cancelled = false; // prevent state update after unmount

    setState({ data: null, loading: true, error: null });

    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<T>;
      })
      .then((data) => {
        if (!cancelled) setState({ data, loading: false, error: null });
      })
      .catch((error: Error) => {
        if (!cancelled) setState({ data: null, loading: false, error });
      });

    return () => {
      cancelled = true; // cleanup on unmount or url change
    };
  }, [url]);

  return state;
}

export {
  Counter,
  useUser,
  useCart,
  useDocumentTitle,
  useWindowSize,
  useInputFocus,
  useInterval,
  useSearch,
  useFetch,
};
