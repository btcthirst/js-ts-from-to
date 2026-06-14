// ─── Utility Types ───────────────────────────────────────────────────────────
// Run: npx ts-node 04-utility-types.ts

interface User {
  id: number;
  name: string;
  email: string;
  age: number;
  role: "user" | "admin";
  createdAt: Date;
}

// ── Partial<T> ────────────────────────────────────────────────────────────────
// Makes all properties optional — useful for update/patch operations

type UserUpdate = Partial<User>;

function updateUser(id: number, patch: Partial<User>): User {
  const current: User = {
    id,
    name: "Alice",
    email: "alice@example.com",
    age: 30,
    role: "user",
    createdAt: new Date(),
  };
  return { ...current, ...patch };
}

console.log(updateUser(1, { name: "Bob", age: 25 }));

// ── Required<T> ───────────────────────────────────────────────────────────────
// Makes all optional properties required

interface Config {
  host?: string;
  port?: number;
  debug?: boolean;
}

type FullConfig = Required<Config>;
// { host: string; port: number; debug: boolean }

// ── Readonly<T> ───────────────────────────────────────────────────────────────
// Makes all properties readonly

type ImmutableUser = Readonly<User>;

const frozenUser: ImmutableUser = {
  id: 1,
  name: "Alice",
  email: "alice@example.com",
  age: 30,
  role: "user",
  createdAt: new Date(),
};
// frozenUser.name = "Bob"; // Error

// ── Pick<T, K> ────────────────────────────────────────────────────────────────
// Select a subset of properties

type UserPreview = Pick<User, "id" | "name" | "role">;
// { id: number; name: string; role: "user" | "admin" }

const preview: UserPreview = { id: 1, name: "Alice", role: "user" };

// ── Omit<T, K> ────────────────────────────────────────────────────────────────
// Exclude specific properties

type PublicUser = Omit<User, "email" | "createdAt">;
// { id: number; name: string; age: number; role: "user" | "admin" }

type CreateUserDTO = Omit<User, "id" | "createdAt">; // id/createdAt set by server

// ── Record<K, V> ──────────────────────────────────────────────────────────────
// Object type with specific key and value types

type RolePermissions = Record<"user" | "admin" | "superadmin", string[]>;

const permissions: RolePermissions = {
  user: ["read"],
  admin: ["read", "write"],
  superadmin: ["read", "write", "delete"],
};

// Dynamic keys
type UserMap = Record<string, User>;

// ── Exclude<T, U> & Extract<T, U> ────────────────────────────────────────────

type AllRoles = "user" | "admin" | "superadmin" | "guest";

type PrivilegedRoles = Exclude<AllRoles, "user" | "guest">;
// "admin" | "superadmin"

type BasicRoles = Extract<AllRoles, "user" | "guest" | "viewer">;
// "user" | "guest"  (only the ones that overlap)

// ── NonNullable<T> ────────────────────────────────────────────────────────────

type MaybeString = string | null | undefined;
type DefinitelyString = NonNullable<MaybeString>; // string

// ── ReturnType<T> ─────────────────────────────────────────────────────────────

function createSession(userId: number) {
  return {
    sessionId: Math.random().toString(36).slice(2),
    userId,
    expiresAt: new Date(Date.now() + 3600_000),
  };
}

type Session = ReturnType<typeof createSession>;
// { sessionId: string; userId: number; expiresAt: Date }

// ── Parameters<T> ─────────────────────────────────────────────────────────────

type SessionParams = Parameters<typeof createSession>;
// [userId: number]

function callWithUserId(fn: (...args: SessionParams) => Session, userId: number): Session {
  return fn(userId);
}

// ── InstanceType<T> ──────────────────────────────────────────────────────────

class ApiClient {
  constructor(public baseUrl: string) {}
  get(path: string): Promise<unknown> {
    return fetch(`${this.baseUrl}${path}`).then((r) => r.json());
  }
}

type ClientInstance = InstanceType<typeof ApiClient>;
// ApiClient

// ── Awaited<T> ────────────────────────────────────────────────────────────────

async function fetchUsers(): Promise<User[]> {
  return [];
}

type Users = Awaited<ReturnType<typeof fetchUsers>>; // User[]

// ── ConstructorParameters<T> ─────────────────────────────────────────────────

type ApiClientArgs = ConstructorParameters<typeof ApiClient>;
// [baseUrl: string]

// ── Practical Combinations ────────────────────────────────────────────────────

// Deep Partial — for nested update payloads
type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K];
};

interface AppState {
  user: { name: string; preferences: { theme: string; lang: string } };
  ui: { sidebar: boolean };
}

function mergeState(state: AppState, patch: DeepPartial<AppState>): AppState {
  return JSON.parse(JSON.stringify({ ...state, ...patch })) as AppState;
}

// Branded types — prevent mixing IDs of different entities
type UserId = number & { readonly __brand: "UserId" };
type PostId = number & { readonly __brand: "PostId" };

function toUserId(id: number): UserId {
  return id as UserId;
}

function getUser(id: UserId): string {
  return `User ${id}`;
}

const uid = toUserId(1);
getUser(uid);
// getUser(1 as PostId); // Error — PostId is not assignable to UserId
