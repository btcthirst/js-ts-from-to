// ─── Services & Dependency Injection ─────────────────────────────────────────
// Angular 17+ | inject() | InjectionToken | providedIn

import {
  Injectable,
  inject,
  InjectionToken,
  PLATFORM_ID,
  makeEnvironmentProviders,
  type EnvironmentProviders,
} from "@angular/core";
import { isPlatformBrowser } from "@angular/common";
import { HttpClient } from "@angular/common/http";
import { Observable, of, throwError } from "rxjs";
import { catchError, map, retry } from "rxjs/operators";

// ── Basic Service ─────────────────────────────────────────────────────────────

export interface User {
  id: number;
  name: string;
  email: string;
}

// providedIn: 'root' — singleton, tree-shakeable (no need to add to providers array)
@Injectable({ providedIn: "root" })
export class UserService {
  private http = inject(HttpClient);
  private baseUrl = "/api/users";

  getAll(): Observable<User[]> {
    return this.http.get<User[]>(this.baseUrl).pipe(
      retry(2),
      catchError((err) => {
        console.error("UserService.getAll error:", err);
        return throwError(() => new Error("Failed to load users"));
      })
    );
  }

  getById(id: number): Observable<User> {
    return this.http.get<User>(`${this.baseUrl}/${id}`);
  }

  create(dto: Omit<User, "id">): Observable<User> {
    return this.http.post<User>(this.baseUrl, dto);
  }

  update(id: number, patch: Partial<User>): Observable<User> {
    return this.http.patch<User>(`${this.baseUrl}/${id}`, patch);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}

// ── InjectionToken — typed tokens for primitives / configs ───────────────────

export interface AppConfig {
  apiUrl: string;
  featureFlags: Record<string, boolean>;
  maxRetries: number;
}

export const APP_CONFIG = new InjectionToken<AppConfig>("APP_CONFIG");

// Use in providers (e.g. app.config.ts):
// providers: [
//   { provide: APP_CONFIG, useValue: { apiUrl: '/api', featureFlags: {}, maxRetries: 3 } }
// ]

@Injectable({ providedIn: "root" })
export class ApiClient {
  private config = inject(APP_CONFIG);
  private http = inject(HttpClient);

  get<T>(path: string): Observable<T> {
    return this.http
      .get<T>(`${this.config.apiUrl}${path}`)
      .pipe(retry(this.config.maxRetries));
  }
}

// ── Platform-aware service ────────────────────────────────────────────────────

@Injectable({ providedIn: "root" })
export class StorageService {
  private platformId = inject(PLATFORM_ID);

  private get isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }

  get<T>(key: string): T | null {
    if (!this.isBrowser) return null;
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }

  set<T>(key: string, value: T): void {
    if (!this.isBrowser) return;
    localStorage.setItem(key, JSON.stringify(value));
  }

  remove(key: string): void {
    if (!this.isBrowser) return;
    localStorage.removeItem(key);
  }
}

// ── Scoped service (component-level) ─────────────────────────────────────────

// Service provided at component level — new instance per component
@Injectable()
export class FormStateService {
  private dirty = false;

  markDirty(): void { this.dirty = true; }
  markClean(): void { this.dirty = false; }
  isDirty(): boolean { return this.dirty; }
}

// In component:
// @Component({
//   providers: [FormStateService], // new instance per component
// })
// export class EditFormComponent {
//   formState = inject(FormStateService);
// }

// ── Factory provider ──────────────────────────────────────────────────────────

export abstract class Logger {
  abstract log(message: string): void;
  abstract error(message: string, err?: unknown): void;
}

@Injectable()
export class ConsoleLogger extends Logger {
  log(message: string): void { console.log(`[LOG] ${message}`); }
  error(message: string, err?: unknown): void { console.error(`[ERROR] ${message}`, err); }
}

@Injectable()
export class SilentLogger extends Logger {
  log(_message: string): void { /* noop in tests */ }
  error(_message: string, _err?: unknown): void { /* noop */ }
}

// ── Environment providers (for library authors / feature configs) ─────────────

export function provideMyFeature(config: { apiUrl: string }): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: APP_CONFIG, useValue: { ...config, featureFlags: {}, maxRetries: 3 } },
    { provide: Logger, useClass: ConsoleLogger },
    UserService,
  ]);
}

// In main.ts / app.config.ts:
// bootstrapApplication(AppComponent, {
//   providers: [
//     provideMyFeature({ apiUrl: 'https://api.example.com' }),
//     provideHttpClient(),
//   ]
// });
