# Angular Architecture / Архітектура Angular

## 1. Standalone vs NgModule

З Angular 17 **NgModule — застарілий підхід**. Standalone — рекомендований за замовчуванням.

```
NgModule (старий)                 Standalone (новий)
─────────────────                 ──────────────────
@NgModule({                       @Component({
  declarations: [Comp],             standalone: true,
  imports: [CommonModule],          imports: [CommonModule],
  exports: [Comp],                  selector: 'app-comp',
})                                  template: `...`,
class AppModule {}                })
                                  class CompComponent {}
```

### app.config.ts (замість AppModule)

```ts
import { ApplicationConfig } from "@angular/core";
import { provideRouter } from "@angular/router";
import { provideHttpClient, withInterceptors } from "@angular/common/http";
import { provideAnimations } from "@angular/platform-browser/animations";
import { routes } from "./app.routes";
import { authInterceptor } from "./interceptors/auth.interceptor";

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor])),
    provideAnimations(),
  ],
};
```

---

## 2. Signals vs RxJS — коли що?

| | Signals | RxJS |
|---|---|---|
| **Стан компонента** | ✅ | Можливо |
| **Похідні значення** | ✅ `computed()` | ✅ `map()` |
| **HTTP запити** | Через `toSignal()` | ✅ нативно |
| **WebSocket / events** | Через `toSignal()` | ✅ нативно |
| **Складна логіка потоків** | ❌ | ✅ |
| **Template binding** | ✅ без `async` pipe | Потребує `async` pipe |

```ts
// Signals — простий стан компонента
export class FilterComponent {
  query = signal("");
  minPrice = signal(0);

  // computed автоматично відстежує залежності
  isFiltered = computed(() => this.query() !== "" || this.minPrice() > 0);
}

// RxJS — HTTP + трансформації потоку
@Injectable({ providedIn: "root" })
export class SearchService {
  search(query: string): Observable<Result[]> {
    return this.http.get<Result[]>(`/api/search?q=${query}`).pipe(
      retry(2),
      catchError(() => of([]))
    );
  }
}

// Міст між RxJS та Signals у компоненті
export class SearchComponent {
  private searchService = inject(SearchService);
  query = signal("");

  results = toSignal(
    toObservable(this.query).pipe(
      debounceTime(300),
      switchMap((q) => this.searchService.search(q))
    ),
    { initialValue: [] }
  );
}
```

---

## 3. Lazy Loading (Standalone)

```ts
// app.routes.ts
export const routes: Routes = [
  { path: "", component: HomeComponent },
  {
    path: "products",
    loadComponent: () =>
      import("./products/product-list.component").then((m) => m.ProductListComponent),
  },
  {
    path: "admin",
    loadChildren: () =>
      import("./admin/admin.routes").then((m) => m.ADMIN_ROUTES),
    canActivate: [authGuard],
  },
];

// admin/admin.routes.ts
export const ADMIN_ROUTES: Routes = [
  { path: "", component: AdminDashboardComponent },
  { path: "users", component: AdminUsersComponent },
];
```

---

## 4. HTTP Interceptors (functional)

```ts
// auth.interceptor.ts
import { HttpInterceptorFn } from "@angular/common/http";
import { inject } from "@angular/core";
import { AuthService } from "./auth.service";

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const token = auth.getToken();

  if (!token) return next(req);

  const authedReq = req.clone({
    setHeaders: { Authorization: `Bearer ${token}` },
  });
  return next(authedReq);
};

// loading.interceptor.ts
import { HttpInterceptorFn } from "@angular/common/http";
import { inject } from "@angular/core";
import { finalize } from "rxjs/operators";
import { LoadingService } from "./loading.service";

export const loadingInterceptor: HttpInterceptorFn = (req, next) => {
  const loading = inject(LoadingService);
  loading.show();
  return next(req).pipe(finalize(() => loading.hide()));
};
```

---

## 5. Guards (functional)

```ts
// auth.guard.ts
import { inject } from "@angular/core";
import { Router, type CanActivateFn } from "@angular/router";
import { AuthService } from "./auth.service";

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.isAuthenticated()) return true;
  return router.createUrlTree(["/login"]);
};

// role.guard.ts
export const roleGuard = (requiredRole: string): CanActivateFn =>
  () => {
    const auth = inject(AuthService);
    return auth.hasRole(requiredRole);
  };

// In routes:
// { path: 'admin', canActivate: [authGuard, roleGuard('admin')] }
```

---

## 6. Структура проєкту

```
src/
├── app/
│   ├── core/                 ← singleton сервіси, interceptors, guards
│   │   ├── services/
│   │   ├── interceptors/
│   │   └── guards/
│   ├── shared/               ← компоненти/pipes/directives що реюзаються
│   │   ├── components/
│   │   ├── pipes/
│   │   └── directives/
│   ├── features/             ← feature-модулі, кожен lazy-loaded
│   │   ├── products/
│   │   │   ├── components/
│   │   │   ├── services/
│   │   │   └── products.routes.ts
│   │   └── admin/
│   ├── app.component.ts
│   ├── app.config.ts
│   └── app.routes.ts
└── environments/
```

---

## Шпаргалка

| Концепт | Angular 17+ підхід |
|---|---|
| Модулі | Standalone Components (без NgModule) |
| Стан UI | Signals + `computed()` |
| HTTP | `HttpClient` + `toSignal()` |
| Потоки | RxJS (залишається для складних async) |
| DI | `inject()` функція (не constructor) |
| Lazy loading | `loadComponent` / `loadChildren` |
| Interceptors | Functional (`HttpInterceptorFn`) |
| Guards | Functional (`CanActivateFn`) |
