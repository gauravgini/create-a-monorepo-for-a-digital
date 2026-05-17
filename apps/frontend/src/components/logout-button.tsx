"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

function clearCookie(name: string) {
  document.cookie = `${name}=; path=/; max-age=0; samesite=lax`;
}

export function LogoutButton() {
  const router = useRouter();

  function logout() {
    clearCookie("access_token");
    clearCookie("refresh_token");
    clearCookie("user_role");
    clearCookie("user_name");
    router.push("/login");
    router.refresh();
  }

  return (
    <Button variant="ghost" size="sm" onClick={logout}>
      <LogOut className="h-4 w-4" />
      Sign out
    </Button>
  );
}
