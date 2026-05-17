import { ClipboardCheck } from "lucide-react";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Exam, fetchWithAuth } from "@/lib/server-api";

export default async function ExamsPage() {
  const exams = await fetchWithAuth<Exam[]>("/exams/", []);

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-3xl font-semibold tracking-normal">Exam portal</h1>
        <p className="mt-2 text-muted-foreground">Students see exams from assigned courses.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {exams.length ? (
          exams.map((exam) => (
            <Card key={exam.id}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ClipboardCheck className="h-4 w-4 text-primary" />
                  {exam.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <p>
                  {exam.duration_minutes} minutes. {exam.question_count ?? 0} questions.{" "}
                  {exam.is_published ? "Published" : "Draft"}.
                </p>
                <Button asChild size="sm">
                  <Link href={`/exams/${exam.id}`}>Start exam</Link>
                </Button>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card>
            <CardContent className="p-5 text-sm text-muted-foreground">No exams are assigned yet.</CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
