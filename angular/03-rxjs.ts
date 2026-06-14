// ─── RxJS in Angular ─────────────────────────────────────────────────────────
// Focus: operators most common in Angular apps

import { inject, Injectable, signal } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { FormControl } from "@angular/forms";
import {
  Observable,
  Subject,
  BehaviorSubject,
  combineLatest,
  from,
  of,
  timer,
  EMPTY,
  throwError,
} from "rxjs";
import {
  map,
  filter,
  switchMap,
  mergeMap,
  concatMap,
  exhaustMap,
  debounceTime,
  distinctUntilChanged,
  takeUntil,
  takeUntilDestroyed,
  catchError,
  retry,
  retryWhen,
  tap,
  shareReplay,
  startWith,
  withLatestFrom,
  scan,
  finalize,
} from "rxjs/operators";
import { DestroyRef } from "@angular/core";

// ── Subject vs BehaviorSubject ────────────────────────────────────────────────

// Subject — multicast, no initial value, late subscribers miss past emissions
const events$ = new Subject<string>();
events$.subscribe((e) => console.log("A:", e));
events$.next("click");        // A: click
events$.subscribe((e) => console.log("B:", e)); // B: misses "click"
events$.next("hover");        // A: hover  B: hover

// BehaviorSubject — holds current value, new subscribers get it immediately
const count$ = new BehaviorSubject(0);
count$.subscribe((v) => console.log("count:", v)); // count: 0 (immediately)
count$.next(1); // count: 1
count$.next(2); // count: 2
console.log(count$.value);   // 2 — synchronous read

// ReplaySubject — replays N past values to new subscribers
import { ReplaySubject } from "rxjs";
const replay$ = new ReplaySubject<number>(3); // buffer last 3
replay$.next(1);
replay$.next(2);
replay$.next(3);
replay$.next(4);
replay$.subscribe((v) => console.log("replay:", v)); // 2, 3, 4

// ── Higher-order mapping operators ───────────────────────────────────────────
//
// All accept a projection: (value) => Observable
//
// switchMap  — cancels previous inner observable (search, route-driven fetches)
// mergeMap   — runs all concurrently (parallel requests)
// concatMap  — queues, runs one at a time (ordered operations)
// exhaustMap — ignores new until current completes (login button)

const searchControl = new FormControl("");

// Typeahead search — switchMap cancels in-flight request on every keystroke
const results$ = searchControl.valueChanges.pipe(
  debounceTime(300),                          // wait for user to stop typing
  distinctUntilChanged(),                     // skip if value didn't change
  filter((q): q is string => q !== null && q.length > 1),
  switchMap((query) =>
    from(fetch(`/api/search?q=${encodeURIComponent(query)}`).then((r) => r.json())).pipe(
      catchError(() => of([]))                // on error — emit empty array
    )
  )
);

// ── Service with BehaviorSubject state ────────────────────────────────────────

export interface Product {
  id: number;
  name: string;
  price: number;
}

@Injectable({ providedIn: "root" })
export class ProductStore {
  private http = inject(HttpClient);
  private destroyRef = inject(DestroyRef);

  private _products$ = new BehaviorSubject<Product[]>([]);
  private _loading$ = new BehaviorSubject(false);
  private _error$ = new BehaviorSubject<string | null>(null);

  // Public read-only observables
  readonly products$ = this._products$.asObservable();
  readonly loading$ = this._loading$.asObservable();
  readonly error$ = this._error$.asObservable();

  // Derived observable
  readonly totalValue$ = this.products$.pipe(
    map((products) => products.reduce((sum, p) => sum + p.price, 0)),
    shareReplay(1)  // cache last value, share among subscribers
  );

  loadProducts(): void {
    this._loading$.next(true);
    this._error$.next(null);

    this.http
      .get<Product[]>("/api/products")
      .pipe(
        retry(2),
        catchError((err: Error) => {
          this._error$.next(err.message);
          return EMPTY; // complete without emitting
        }),
        finalize(() => this._loading$.next(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((products) => this._products$.next(products));
  }
}

// ── combineLatest — combine multiple streams ──────────────────────────────────

@Injectable({ providedIn: "root" })
export class FilteredProductService {
  private store = inject(ProductStore);

  private filter$ = new BehaviorSubject<string>("");
  private sortBy$ = new BehaviorSubject<"name" | "price">("name");

  // Emits whenever products, filter, or sort changes
  readonly filteredProducts$ = combineLatest([
    this.store.products$,
    this.filter$,
    this.sortBy$,
  ]).pipe(
    map(([products, filter, sortBy]) =>
      products
        .filter((p) => p.name.toLowerCase().includes(filter.toLowerCase()))
        .sort((a, b) =>
          sortBy === "name"
            ? a.name.localeCompare(b.name)
            : a.price - b.price
        )
    ),
    shareReplay(1)
  );

  setFilter(value: string): void { this.filter$.next(value); }
  setSortBy(value: "name" | "price"): void { this.sortBy$.next(value); }
}

// ── scan — accumulate state over time ────────────────────────────────────────

// Like Array.reduce but over time
const clicks$ = new Subject<void>();

const clickCount$ = clicks$.pipe(
  scan((acc) => acc + 1, 0),
  startWith(0)  // emit 0 immediately so UI doesn't start blank
);

// ── Error handling patterns ───────────────────────────────────────────────────

function fetchWithRetry<T>(url: string): Observable<T> {
  return from(fetch(url).then((r) => {
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json() as Promise<T>;
  })).pipe(
    retry({
      count: 3,
      delay: (error, retryCount) => timer(retryCount * 1000), // exponential backoff
    }),
    catchError((err: Error) => {
      console.error("fetchWithRetry exhausted:", err.message);
      return throwError(() => err);
    })
  );
}

// ── toSignal — bridge RxJS → Signals ────────────────────────────────────────

import { toSignal, toObservable } from "@angular/core/rxjs-interop";

@Injectable({ providedIn: "root" })
export class SignalBridgeService {
  private store = inject(ProductStore);

  // Observable → Signal (auto-unsubscribes via injection context)
  readonly products = toSignal(this.store.products$, { initialValue: [] });
  readonly loading = toSignal(this.store.loading$, { initialValue: false });

  // Signal → Observable
  readonly searchSignal = signal("");
  readonly searchResults$ = toObservable(this.searchSignal).pipe(
    debounceTime(300),
    distinctUntilChanged(),
    switchMap((q) => (q ? fetchWithRetry<Product[]>(`/api/search?q=${q}`) : of([])))
  );
}
