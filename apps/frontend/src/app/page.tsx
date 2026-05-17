import Link from "next/link";
import { BookOpen, ClipboardCheck, Image, PlayCircle, Trophy } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getHealth } from "@/lib/api";

const modules = [
  { label: "Course/content management", value: "12 active courses", icon: BookOpen },
  { label: "Digital slide viewer", value: "Whole-slide image workspace", icon: Image },
  { label: "Video lessons", value: "Guided pathology teaching", icon: PlayCircle },
  { label: "MCQ and exams", value: "Assessment-ready question bank", icon: ClipboardCheck },
  { label: "Results dashboard", value: "Progress and cohort analytics", icon: Trophy }
];

export default async function HomePage() {
  const health = await getHealth();

  return (
    <AppShell>
      <section className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-5">
          <div className="rounded-lg border bg-card p-6">
            <p className="text-sm font-medium text-primary">Digital microscopy education</p>
            <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-normal">
              Teach microscopy with slides, lessons, exams, and measurable learner progress.
            </h1>
            <p className="mt-4 max-w-2xl text-muted-foreground">
              A role-based platform starter for students, teachers, and administrators.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild>
                <Link href="/slides">Open slide viewer</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/courses">Browse courses</Link>
              </Button>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {modules.map((module) => (
              <Card key={module.label}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <module.icon className="h-4 w-4 text-primary" />
                    {module.label}
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">{module.value}</CardContent>
              </Card>
            ))}
          </div>
        </div>
        <aside className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Platform status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span>Backend API</span>
                <span className="rounded-md bg-accent px-2 py-1 font-medium text-accent-foreground">
                  {health.status}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {["student", "teacher", "admin"].map((role) => (
                  <div key={role} className="rounded-md border p-3 text-center capitalize">
                    {role}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </aside>
      </section>
    </AppShell>
  );
}
