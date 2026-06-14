// ─── Next.js 14+ Data Fetching ───────────────────────────────────────────────
// App Router | Server Components | Server Actions | Route Handlers

// ── Types ─────────────────────────────────────────────────────────────────────

export interface Post {
  id: number;
  title: string;
  body: string;
  userId: number;
}

export interface User {
  id: number;
  name: string;
  email: string;
}

// ── Server Component fetch patterns ──────────────────────────────────────────

// Default: cached indefinitely (equivalent to { cache: 'force-cache' })
async function getPost(id: number): Promise<Post> {
  const res = await fetch(`https://jsonplaceholder.typicode.com/posts/${id}`);
  if (!res.ok) throw new Error(`Failed to fetch post ${id}`);
  return res.json() as Promise<Post>;
}

// SSR — no cache, fresh on every request
async function getUserSSR(id: number): Promise<User> {
  const res = await fetch(`https://jsonplaceholder.typicode.com/users/${id}`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Failed to fetch user ${id}`);
  return res.json() as Promise<User>;
}

// ISR — revalidate every N seconds
async function getPosts(): Promise<Post[]> {
  const res = await fetch("https://jsonplaceholder.typicode.com/posts", {
    next: { revalidate: 60 }, // ISR: regenerate at most once per minute
  });
  if (!res.ok) throw new Error("Failed to fetch posts");
  return res.json() as Promise<Post[]>;
}

// On-demand revalidation tag
async function getPostsByTag(tag: string): Promise<Post[]> {
  const res = await fetch(`/api/posts?tag=${tag}`, {
    next: { tags: [`posts-${tag}`] }, // invalidate via revalidateTag('posts-...')
  });
  if (!res.ok) throw new Error("Failed to fetch tagged posts");
  return res.json() as Promise<Post[]>;
}

// ── Parallel data fetching ────────────────────────────────────────────────────

// Always fetch in parallel — do NOT await sequentially in Server Components
async function getPageData(postId: number, userId: number) {
  // ✅ Parallel — both requests fire simultaneously
  const [post, user] = await Promise.all([getPost(postId), getUserSSR(userId)]);
  return { post, user };
}

// ── generateStaticParams — statically generate routes ────────────────────────

// app/posts/[id]/page.tsx
export async function generateStaticParams(): Promise<Array<{ id: string }>> {
  const posts = await getPosts();
  return posts.map((post) => ({ id: String(post.id) }));
}

// ── Server Actions ────────────────────────────────────────────────────────────

// "use server" marks functions as server-side — callable from client components
// Place at top of file or per-function

// Form action (next/form or <form action={createPost}>)
export async function createPost(formData: FormData): Promise<Post> {
  "use server";

  const title = formData.get("title") as string;
  const body = formData.get("body") as string;

  if (!title?.trim()) throw new Error("Title is required");

  const res = await fetch("https://jsonplaceholder.typicode.com/posts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, body, userId: 1 }),
  });

  if (!res.ok) throw new Error("Failed to create post");

  const post = (await res.json()) as Post;

  // Invalidate cached data after mutation
  const { revalidatePath, revalidateTag } = await import("next/cache");
  revalidatePath("/posts");
  revalidateTag("posts");

  return post;
}

// Action with typed return (useFormState / useActionState)
export interface ActionResult {
  success: boolean;
  error?: string;
  data?: Post;
}

export async function deletePost(id: number): Promise<ActionResult> {
  "use server";

  try {
    const res = await fetch(`https://jsonplaceholder.typicode.com/posts/${id}`, {
      method: "DELETE",
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const { revalidatePath } = await import("next/cache");
    revalidatePath("/posts");

    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Unknown error",
    };
  }
}

// ── Route Handler (API Routes in App Router) ──────────────────────────────────

// app/api/posts/route.ts
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

export async function GET(request: NextRequest): Promise<NextResponse> {
  const searchParams = request.nextUrl.searchParams;
  const limit = Number(searchParams.get("limit") ?? 10);

  try {
    const posts = await getPosts();
    return NextResponse.json(posts.slice(0, limit));
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = (await request.json()) as Omit<Post, "id">;

    if (!body.title) {
      return NextResponse.json({ error: "Title required" }, { status: 400 });
    }

    const res = await fetch("https://jsonplaceholder.typicode.com/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const post = (await res.json()) as Post;
    return NextResponse.json(post, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
}

// app/api/posts/[id]/route.ts
export async function GET_BY_ID(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  const { id } = await params; // params is a Promise in Next.js 15
  const post = await getPost(Number(id));
  return NextResponse.json(post);
}

export { getPost, getPosts, getUserSSR, getPageData };
