"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { API_URL } from "@/lib/api";

type ResultAnswer = {
  id: number;
  is_correct: boolean;
  explanation: string;
  selected_choice: { id: number; text: string } | null;
  correct_choice: { id: number; text: string } | null;
  question: {
    id: number;
    topic: string;
    prompt: string;
    choices: Array<{ id: number; text: string }>;
  };
};

type ResultPayload = {
  attempt: {
    id: number;
    score: string;
    max_score: string;
    exam: { title: string };
  };
  answers: ResultAnswer[];
};

function getCookie(name: string) {
  if (typeof document === "undefined") return "";
  return (
    document.cookie
      .split("; ")
      .find((row) => row.startsWith(`${name}=`))
      ?.split("=")[1] ?? ""
  );
}

export function ExamResultView({ attemptId }: { attemptId: number }) {
  const [result, setResult] = useState<ResultPayload | null>(null);

  useEffect(() => {
    const token = decodeURIComponent(getCookie("access_token"));
    fetch(`${API_URL}/exam-attempts/${attemptId}/result/`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then((response) => (response.ok ? response.json() : null))
      .then(setResult)
      .catch(() => setResult(null));
  }, [attemptId]);

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-3xl font-semibold tracking-normal">{result?.attempt.exam.title ?? "Exam result"}</h1>
        <p className="mt-2 text-muted-foreground">
          Score: {result?.attempt.score ?? "-"} / {result?.attempt.max_score ?? "-"}
        </p>
      </div>
      <div className="space-y-4">
        {result?.answers.map((answer, index) => (
          <Card key={answer.id}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {answer.is_correct ? (
                  <CheckCircle2 className="h-5 w-5 text-primary" />
                ) : (
                  <XCircle className="h-5 w-5 text-destructive" />
                )}
                Question {index + 1}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <p className="font-medium">{answer.question.prompt}</p>
              <p className="text-muted-foreground">Your answer: {answer.selected_choice?.text ?? "No answer"}</p>
              <p className="text-muted-foreground">Correct answer: {answer.correct_choice?.text ?? "Not set"}</p>
              <div className="rounded-md bg-accent p-3 text-accent-foreground">
                {answer.explanation || "No explanation has been added for this question."}
              </div>
            </CardContent>
          </Card>
        )) ?? (
          <Card>
            <CardContent className="p-5 text-sm text-muted-foreground">Loading result...</CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
