export type UserRole = "student" | "teacher" | "admin";

export type AuthUser = {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: UserRole;
};

export type LoginResponse = {
  access: string;
  refresh: string;
  user: AuthUser;
};

export const roleHome: Record<UserRole, string> = {
  student: "/courses",
  teacher: "/teacher",
  admin: "/admin"
};

export function isUserRole(value: string | undefined): value is UserRole {
  return value === "student" || value === "teacher" || value === "admin";
}
