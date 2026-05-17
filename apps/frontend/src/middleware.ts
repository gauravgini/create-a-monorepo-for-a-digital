import { NextResponse, type NextRequest } from "next/server";
import { isUserRole, type UserRole } from "@/lib/auth";

const protectedRoutes: Array<{ prefix: string; roles: UserRole[] }> = [
  { prefix: "/courses", roles: ["student", "teacher", "admin"] },
  { prefix: "/slides", roles: ["student", "teacher", "admin"] },
  { prefix: "/exams", roles: ["student", "teacher", "admin"] },
  { prefix: "/teacher", roles: ["teacher", "admin"] },
  { prefix: "/admin", roles: ["admin"] }
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const route = protectedRoutes.find((item) => pathname === item.prefix || pathname.startsWith(`${item.prefix}/`));

  if (!route) {
    return NextResponse.next();
  }

  const token = request.cookies.get("access_token")?.value;
  const role = request.cookies.get("user_role")?.value;

  if (!token || !isUserRole(role)) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (!route.roles.includes(role)) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/courses/:path*", "/slides/:path*", "/exams/:path*", "/teacher/:path*", "/admin/:path*"]
};
