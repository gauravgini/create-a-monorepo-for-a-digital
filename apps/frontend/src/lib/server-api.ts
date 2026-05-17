import { cookies } from "next/headers";
import { API_URL } from "@/lib/api";

export type Course = {
  id: number;
  title: string;
  summary: string;
  is_published: boolean;
  lessons: Array<{ id: number; title: string; sort_order: number }>;
};

export type Exam = {
  id: number;
  title: string;
  description: string;
  duration_minutes: number;
  is_published: boolean;
  question_count: number;
};

export async function fetchWithAuth<T>(path: string, fallback: T): Promise<T> {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;

  if (!token) {
    return fallback;
  }

  try {
    const response = await fetch(`${API_URL}${path}`, {
      headers: {
        Authorization: `Bearer ${token}`
      },
      cache: "no-store"
    });

    if (!response.ok) {
      return fallback;
    }

    return response.json() as Promise<T>;
  } catch {
    return fallback;
  }
}
