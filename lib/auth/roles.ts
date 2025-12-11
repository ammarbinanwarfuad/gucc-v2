import { IUser } from "@/models/User";

export function isSuperadmin(user: IUser | { roles?: string[] } | null | undefined): boolean {
  if (!user || !user.roles) return false;
  return user.roles.includes("superadmin");
}

export function isModerator(user: IUser | { roles?: string[] } | null | undefined): boolean {
  if (!user || !user.roles) return false;
  return user.roles.includes("moderator") || user.roles.includes("superadmin");
}

export function hasRole(user: IUser | { roles?: string[] } | null | undefined, role: string): boolean {
  if (!user || !user.roles) return false;
  return user.roles.includes(role);
}

export function canManageUsers(user: IUser | { roles?: string[] } | null | undefined): boolean {
  return isSuperadmin(user);
}

export function canManageContent(user: IUser | { roles?: string[] } | null | undefined): boolean {
  return isModerator(user);
}
