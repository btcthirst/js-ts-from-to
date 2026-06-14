# Next.js Routing / Маршрутизація Next.js

## App Router — файлова структура

```
app/
├── layout.tsx              ← root layout (обов'язковий, html+body)
├── page.tsx                ← /
├── loading.tsx             ← Suspense fallback для /
├── error.tsx               ← Error boundary для /
├── not-found.tsx           ← 404
│
├── about/
│   └── page.tsx            ← /about
│
├── blog/
│   ├── layout.tsx          ← layout для всіх /blog/* маршрутів
│   ├── page.tsx            ← /blog
│   └── [slug]/
│       ├── page.tsx        ← /blog/my-post
│       └── loading.tsx     ← окремий loading для /blog/[slug]
│
├── shop/
│   └── [...categories]/
│       └── page.tsx        ← /shop/a/b/c  (catch-all)
│
├── (marketing)/            ← Route Group — не впливає на URL
│   ├── layout.tsx          ← layout тільки для цієї групи
│   ├── page.tsx            ← /
│   └── about/
│       └── page.tsx        ← /about
│
└── api/
    └── users/
        └── route.ts        ← GET /api/users, POST /api/users
```

---

## Server vs Client Components

```tsx
// ✅ Server Component (за замовчуванням) — немає "use client"
// - async/await в компоненті
// - прямий доступ до БД, файлової системи
// - не надсилає JS клієнту
// - НЕ може: useState, useEffect, onClick, браузерні API

async function PostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const post = await getPost(Number(id)); // fetch прямо тут — ok

  return (
    <article>
      <h1>{post.title}</h1>
      <p>{post.body}</p>
      <LikeButton postId={post.id} /> {/* ← Client Component */}
    </article>
  );
}

// ✅ Client Component — потрібен стан, ефекти, браузерні API
"use client";

import { useState } from "react";

function LikeButton({ postId }: { postId: number }) {
  const [liked, setLiked] = useState(false);
  return (
    <button onClick={() => setLiked((l) => !l)}>
      {liked ? "❤️" : "🤍"} Like post {postId}
    </button>
  );
}
```

### Правило: «push client components down the tree»

```
Page (Server)           ← fetch, async OK
  └── Article (Server)  ← отримує дані через props
        └── LikeButton ("use client") ← тільки цей компонент — клієнт
```

---

## Layouts

```tsx
// app/layout.tsx — обов'язковий root layout
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { template: "%s | MyApp", default: "MyApp" },
  description: "My Next.js application",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

// app/dashboard/layout.tsx — вкладений layout
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="dashboard">
      <Sidebar />
      <main>{children}</main>
    </div>
  );
}
```

---

## Loading & Error UI

```tsx
// app/blog/[slug]/loading.tsx — автоматично обгортає page.tsx у <Suspense>
export default function Loading() {
  return <div className="skeleton" aria-label="Loading post..." />;
}

// app/blog/[slug]/error.tsx — "use client" обов'язковий (Error Boundary)
"use client";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorProps) {
  return (
    <div>
      <h2>Something went wrong</h2>
      <p>{error.message}</p>
      <button onClick={reset}>Try again</button>
    </div>
  );
}

// app/not-found.tsx — кастомна 404
import { notFound } from "next/navigation";

async function BlogPost({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) notFound(); // → рендерить not-found.tsx

  return <article>{post.title}</article>;
}
```

---

## Middleware

```ts
// middleware.ts (root рівень проєкту)
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const token = request.cookies.get("auth-token")?.value;
  const isProtected = request.nextUrl.pathname.startsWith("/dashboard");

  if (isProtected && !token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Додати заголовок до відповіді
  const response = NextResponse.next();
  response.headers.set("x-pathname", request.nextUrl.pathname);
  return response;
}

export const config = {
  matcher: ["/dashboard/:path*", "/api/:path*"],
};
```

---

## Навігація

```tsx
"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import Link from "next/link";

function Navigation() {
  const router = useRouter();
  const pathname = usePathname();         // "/blog/my-post"
  const searchParams = useSearchParams();  // URLSearchParams

  return (
    <nav>
      {/* prefetch за замовчуванням для Link */}
      <Link href="/blog" prefetch={false}>Blog</Link>

      {/* Programmatic navigation */}
      <button onClick={() => router.push("/dashboard")}>Go to dashboard</button>
      <button onClick={() => router.back()}>Back</button>
      <button onClick={() => router.refresh()}>Refresh (re-fetch server data)</button>

      {/* Оновлення search params без перезавантаження */}
      <button
        onClick={() => {
          const params = new URLSearchParams(searchParams.toString());
          params.set("page", "2");
          router.push(`${pathname}?${params.toString()}`);
        }}
      >
        Page 2
      </button>
    </nav>
  );
}
```

---

## Metadata

```tsx
// Static
export const metadata: Metadata = {
  title: "Blog",
  description: "My blog",
  openGraph: { images: ["/og.png"] },
};

// Dynamic — для [slug] сторінок
export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> }
): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  return {
    title: post?.title ?? "Not found",
    description: post?.excerpt,
    openGraph: {
      title: post?.title,
      images: [post?.coverImage ?? "/default-og.png"],
    },
  };
}
```

---

## Шпаргалка

| Потреба | Рішення |
|---|---|
| Спільний UI між маршрутами | `layout.tsx` |
| Loading стан | `loading.tsx` (Suspense) |
| Обробка помилок | `error.tsx` (Error Boundary) |
| 404 | `not-found.tsx` + `notFound()` |
| API endpoint | `route.ts` |
| Auth redirect | `middleware.ts` |
| Статичні сторінки | `generateStaticParams` |
| Серверна мутація | Server Action (`"use server"`) |
| Програмна навігація | `useRouter()` |
