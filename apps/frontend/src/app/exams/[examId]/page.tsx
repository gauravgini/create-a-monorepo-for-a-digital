import Link from "next/link";
import { Clock, ListChecks } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Exam, fetchWithAuth } from "@/lib/server-api";

type PageProps = {
  params: Promise<{ examId: string }>;
};

export default async function ExamStartPage({ params }: PageProps) {
  const { examId } = await params;
  const exam = await fetchWithAuth<Exam | null>(`/exams/${examId}/`, null);

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-3xl font-semibold tracking-normal">{exam?.title ?? "Exam"}</h1>
        <p className="mt-2 text-muted-foreground">{exam?.description || "Review the details before starting."}</p>
      </div>
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Ready to begin</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-md border p-3">
              <Clock className="mb-2 h-4 w-4 text-primary" />
              <p className="font-medium">{exam?.duration_minutes ?? 0} minutes</p>
            </div>
            <div className="rounded-md border p-3">
              <ListChecks className="mb-2 h-4 w-4 text-primary" />
              <p className="font-medium">{exam?.question_count ?? 0} questions</p>
            </div>
          </div>
          <Button asChild>
            <Link href={`/exams/${examId}/take`}>Start timed exam</Link>
          </Button>
        </CardContent>
      </Card>
    </AppShell>
  );
}
