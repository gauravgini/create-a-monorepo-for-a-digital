"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Microscope } from "lucide-react";
import { API_URL } from "@/lib/api";
import { LoginResponse, roleHome } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function setCookie(name: string, value: string, maxAge: number) {
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; samesite=lax`;
}

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/auth/token/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });

      if (!response.ok) {
        setError("Check your username and password.");
        return;
      }

      const data = (await response.json()) as LoginResponse;
      setCookie("access_token", data.access, 60 * 30);
      setCookie("refresh_token", data.refresh, 60 * 60 * 24 * 7);
      setCookie("user_role", data.user.role, 60 * 60 * 24 * 7);
      setCookie("user_name", data.user.first_name || data.user.username, 60 * 60 * 24 * 7);

      const next = new URLSearchParams(window.location.search).get("next");
      router.push(next || roleHome[data.user.role]);
      router.refresh();
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-background px-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="mb-2 flex items-center gap-2 font-semibold">
            <Microscope className="h-5 w-5 text-primary" />
            MicroLearn
          </div>
          <CardTitle>Sign in</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={onSubmit}>
            <label className="block text-sm font-medium">
              Username
              <input
                className="mt-2 h-10 w-full rounded-md border bg-background px-3 outline-none ring-offset-background focus:ring-2 focus:ring-ring"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                autoComplete="username"
                required
              />
            </label>
            <label className="block text-sm font-medium">
              Password
              <input
                className="mt-2 h-10 w-full rounded-md border bg-background px-3 outline-none ring-offset-background focus:ring-2 focus:ring-ring"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                type="password"
                autoComplete="current-password"
                required
              />
            </label>
            {error ? <p className="text-sm text-destructive">{error}</p> : null}
            <Button className="w-full" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Signing in..." : "Sign in"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
