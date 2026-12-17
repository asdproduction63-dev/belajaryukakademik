import type { UserRole } from "@/db/schema";

/** How each role is called in the admin panel. */
export const ROLE_LABEL: Record<UserRole, string> = {
  student: "Murid",
  guru: "Guru",
  admin: "Admin",
};

/** The role dropdown in the admin panel, in the order it is offered. */
export const ROLE_OPTIONS: readonly UserRole[] = ["guru", "student", "admin"];

/** One registered account as the admin list shows it. */
export type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  emailVerified: boolean;
  /** Too many wrong passwords; needs a reset by an admin. */
  locked: boolean;
  /** ISO timestamp of the sign-up. */
  createdAt: string;
  /** Courses the account can open; empty for an account that has bought nothing. */
  courses: { id: string; title: string; slug: string }[];
};

export const USERS_PAGE_SIZE = 30;

export type UserListQuery = {
  /** Name or email; "" for none. */
  q: string;
  /** 1-based page of USERS_PAGE_SIZE accounts. */
  page: number;
};

export type AdminUserList = {
  items: AdminUser[];
  /** Accounts matching the search, per role. */
  counts: Record<UserRole, number> & { all: number };
  /** How many of those are locked. */
  lockedCount: number;
  page: number;
  pageCount: number;
};

type ParamReader = { get(name: string): string | null };

/** Reads `?q=&page=`; unknown values fall back to the first page. */
export function parseUserQuery(params: ParamReader): UserListQuery {
  const page = Number.parseInt(params.get("page") ?? "1", 10);
  return {
    q: (params.get("q") ?? "").trim().slice(0, 80),
    page: Number.isFinite(page) && page >= 1 ? Math.min(page, 10_000) : 1,
  };
}
