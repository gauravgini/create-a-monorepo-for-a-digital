export const API_URL = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api";

export type PlatformSummary = {
  courses: number;
  slides: number;
  videos: number;
  exams: number;
};

export async function getHealth() {
  try {
    const response = await fetch(`${API_URL}/health/`, { next: { revalidate: 30 } });
    if (!response.ok) {
      return { status: "offline" };
    }
    return response.json() as Promise<{ status: string }>;
  } catch {
    return { status: "offline" };
  }
}
