import type { Role } from "@/types/user";

const rank: Record<Role, number> = {
  VIEWER: 1,
  EDITOR: 2,
  ADMIN: 3,
  OWNER: 4,
};

export function canMutate(role: Role) {
  return rank[role] >= rank.EDITOR;
}

export function canAdmin(role: Role) {
  return rank[role] >= rank.ADMIN;
}

export function canOwn(role: Role) {
  return role === "OWNER";
}

export function assertRole(role: Role, minimum: Role) {
  if (rank[role] < rank[minimum]) {
    const error = new Error("Forbidden") as Error & { status: number; code: string };
    error.status = 403;
    error.code = "FORBIDDEN";
    throw error;
  }
}
