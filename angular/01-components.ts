// ─── Angular Components ───────────────────────────────────────────────────────
// Angular 17+ | Standalone | Signals | OnPush

import {
  Component,
  ChangeDetectionStrategy,
  input,
  output,
  signal,
  computed,
  effect,
  OnInit,
  OnDestroy,
  inject,
  DestroyRef,
} from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { interval } from "rxjs";

// ── Basic Standalone Component ────────────────────────────────────────────────

@Component({
  selector: "app-greeting",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<p>Hello, {{ name() }}!</p>`,
})
export class GreetingComponent {
  // Signal input (Angular 17.1+) — replaces @Input()
  name = input.required<string>();

  // Optional input with default
  greeting = input("Hello");
}

// ── Inputs, Outputs, Two-way binding ─────────────────────────────────────────

export interface Product {
  id: number;
  name: string;
  price: number;
  inStock: boolean;
}

@Component({
  selector: "app-product-card",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
  template: `
    <div class="card">
      <h3>{{ product().name }}</h3>
      <p>{{ product().price | currency }}</p>

      @if (product().inStock) {
        <button (click)="onAdd()">Add to cart</button>
      } @else {
        <span>Out of stock</span>
      }
    </div>
  `,
})
export class ProductCardComponent {
  product = input.required<Product>();

  // Output — replaces @Output() EventEmitter
  addToCart = output<Product>();

  onAdd(): void {
    this.addToCart.emit(this.product());
  }
}

// ── Signals: state management inside a component ──────────────────────────────

@Component({
  selector: "app-counter",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <p>Count: {{ count() }}</p>
      <p>Doubled: {{ doubled() }}</p>
      <p>Status: {{ status() }}</p>
      <button (click)="increment()">+</button>
      <button (click)="decrement()">−</button>
      <button (click)="reset()">Reset</button>
    </div>
  `,
})
export class CounterComponent {
  // Writable signal
  count = signal(0);

  // Computed signal — derived from count, auto-updates
  doubled = computed(() => this.count() * 2);

  status = computed(() => {
    const c = this.count();
    if (c > 0) return "positive";
    if (c < 0) return "negative";
    return "zero";
  });

  constructor() {
    // Effect — runs when signals it reads change
    effect(() => {
      console.log(`Count changed to: ${this.count()}`);
    });
  }

  increment(): void {
    this.count.update((c) => c + 1);
  }

  decrement(): void {
    this.count.update((c) => c - 1);
  }

  reset(): void {
    this.count.set(0);
  }
}

// ── Lifecycle with DestroyRef ─────────────────────────────────────────────────

@Component({
  selector: "app-timer",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<p>Elapsed: {{ elapsed() }}s</p>`,
})
export class TimerComponent implements OnInit {
  elapsed = signal(0);

  // inject() — preferred over constructor injection
  private destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    // takeUntilDestroyed(this.destroyRef) auto-unsubscribes on destroy
    interval(1000)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.elapsed.update((n) => n + 1));
  }
}

// ── new Template Control Flow (Angular 17+) ───────────────────────────────────

@Component({
  selector: "app-user-list",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
  template: `
    <!-- @if replaces *ngIf -->
    @if (loading()) {
      <p>Loading...</p>
    } @else if (error()) {
      <p>Error: {{ error() }}</p>
    } @else {
      <!-- @for replaces *ngFor — track is required -->
      @for (user of users(); track user.id) {
        <div>{{ user.name }}</div>
      } @empty {
        <p>No users found.</p>
      }
    }

    <!-- @switch replaces [ngSwitch] -->
    @switch (role()) {
      @case ('admin') { <span>Admin panel</span> }
      @case ('user')  { <span>User dashboard</span> }
      @default        { <span>Guest view</span> }
    }
  `,
})
export class UserListComponent {
  users = input<Array<{ id: number; name: string }>>([]);
  loading = input(false);
  error = input<string | null>(null);
  role = input<"admin" | "user" | "guest">("guest");
}

// ── ContentChild / ViewChild with signals ────────────────────────────────────

import { viewChild, contentChild, ElementRef, AfterViewInit } from "@angular/core";

@Component({
  selector: "app-focus-wrapper",
  standalone: true,
  template: `
    <div #container>
      <ng-content />
    </div>
  `,
})
export class FocusWrapperComponent implements AfterViewInit {
  // Signal-based query (Angular 17.2+) — replaces @ViewChild
  container = viewChild.required<ElementRef<HTMLDivElement>>("container");

  ngAfterViewInit(): void {
    const el = this.container().nativeElement;
    const focusable = el.querySelector<HTMLElement>("input, button, [tabindex]");
    focusable?.focus();
  }
}
