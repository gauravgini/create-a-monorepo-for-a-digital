import Link from "next/link";
import type { ReactNode } from "react";
import { Microscope, Shield, GraduationCap, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LogoutButton } from "@/components/logout-button";

const nav = [
  { href: "/", label: "Portal", icon: LayoutDashboard },
  { href: "/courses", label: "Courses", icon: GraduationCap },
  { href: "/slides", label: "Slides", icon: Microscope },
  { href: "/exams", label: "Exams", icon: GraduationCap },
  { href: "/teacher", label: "Teacher", icon: GraduationCap },
  { href: "/admin", label: "Admin", icon: Shield }
];

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <Microscope className="h-5 w-5 text-primary" />
            MicroLearn
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            {nav.map((item) => (
              <Button key={item.href} asChild variant="ghost" size="sm">
                <Link href={item.href}>
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              </Button>
            ))}
            <LogoutButton />
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6">{children}</main>
    </div>
  );
}
