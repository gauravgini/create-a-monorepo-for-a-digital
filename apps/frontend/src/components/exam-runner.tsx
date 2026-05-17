"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, ChevronLeft, ChevronRight, Flag, Send } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { API_URL } from "@/lib/api";
import { cn } from "@/lib/utils";

type Choice = {
  id: number;
  text: string;
  sort_order: number;
};

type AttemptAnswer = {
  id: number;
  question: {
    id: number;
    topic: string;
    prompt: string;
    difficulty: string;
    linked_slide: number | null;
    image_url: string;
    choices: Choice[];
  };
  selected_choice: number | null;
  is_flagged: boolean;
};

type ExamAttempt = {
  id: number;
  status: "in_progress" | "submitted";
  started_at: string;
  submitted_at: string | null;
  exam: {
    id: number;
    title: string;
    duration_minutes: number;
  };
  answers: AttemptAnswer[];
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

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");
  const remainder = Math.max(seconds % 60, 0)
    .toString()
    .padStart(2, "0");
  return `${minutes}:${remainder}`;
}

export function ExamRunner({ examId }: { examId: number }) {
  const router = useRouter();
  const [attempt, setAttempt] = useState<ExamAttempt | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedChoices, setSelectedChoices] = useState<Record<number, number | null>>({});
  const [flaggedQuestions, setFlaggedQuestions] = useState<Record<number, boolean>>({});
  const [secondsRemaining, setSecondsRemaining] = useState(0);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const token = decodeURIComponent(getCookie("access_token"));
    if (!token) {
      router.push(`/login?next=/exams/${examId}/take`);
      return;
    }

    fetch(`${API_URL}/exams/${examId}/start/`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` }
    })
      .then((response) => {
        if (!response.ok) throw new Error("Unable to start exam.");
        return response.json();
      })
      .then((data: ExamAttempt) => {
        setAttempt(data);
        setSecondsRemaining(data.exam.duration_minutes * 60);
      })
      .catch(() => setError("Unable to start this exam. Check your access and try again."));
  }, [examId, router]);

  const answers = attempt?.answers ?? [];
  const currentAnswer = answers[currentIndex];
  const answeredCount = useMemo(
    () => Object.values(selectedChoices).filter((choiceId) => choiceId !== null && choiceId !== undefined).length,
    [selectedChoices]
  );

  useEffect(() => {
    if (!attempt || attempt.status !== "in_progress") return;
    if (secondsRemaining <= 0) {
      submitExam();
      return;
    }

    const timer = window.setInterval(() => setSecondsRemaining((seconds) => seconds - 1), 1000);
    return () => window.clearInterval(timer);
  }, [attempt, secondsRemaining]);

  function buildPayload() {
    return {
      answers: answers.map((answer) => ({
        question_id: answer.question.id,
        selected_choice_id: selectedChoices[answer.question.id] ?? null,
        is_flagged: flaggedQuestions[answer.question.id] ?? false
      }))
    };
  }

  async function submitExam() {
    if (!attempt || isSubmitting) return;
    setIsSubmitting(true);
    const token = decodeURIComponent(getCookie("access_token"));

    try {
      const response = await fetch(`${API_URL}/exam-attempts/${attempt.id}/submit/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(buildPayload())
      });

      if (!response.ok) {
        setError("Unable to submit exam.");
        return;
      }

      router.push(`/exams/results/${attempt.id}`);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AppShell>
      <div className="mb-6 flex flex-col justify-between gap-3 md:flex-row md:items-end">
        <div>
          <h1 className="text-3xl font-semibold tracking-normal">{attempt?.exam.title ?? "Timed exam"}</h1>
          <p className="mt-2 text-muted-foreground">One question per page. Flag anything you want to revisit.</p>
        </div>
        <div className="rounded-md border bg-card px-4 py-2 text-lg font-semibold">{formatTime(secondsRemaining)}</div>
      </div>

      {error ? (
        <Card>
          <CardContent className="flex items-center gap-2 p-5 text-sm text-destructive">
            <AlertTriangle className="h-4 w-4" />
            {error}
          </CardContent>
        </Card>
      ) : null}

      {currentAnswer ? (
        <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
          <Card>
            <CardHeader>
              <CardTitle>
                Question {currentIndex + 1} of {answers.length}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div>
                <p className="text-sm font-medium text-primary">{currentAnswer.question.topic}</p>
                <h2 className="mt-2 text-xl font-semibold">{currentAnswer.question.prompt}</h2>
                {currentAnswer.question.image_url ? (
                  <img
                    className="mt-4 max-h-72 rounded-md border object-cover"
                    src={currentAnswer.question.image_url}
                    alt=""
                  />
                ) : null}
              </div>

              <div className="space-y-2">
                {currentAnswer.question.choices.map((choice) => {
                  const selected = selectedChoices[currentAnswer.question.id] === choice.id;
                  return (
                    <button
                      key={choice.id}
                      type="button"
                      className={cn(
                        "w-full rounded-md border px-4 py-3 text-left text-sm transition-colors",
                        selected ? "border-primary bg-accent text-accent-foreground" : "hover:bg-accent"
                      )}
                      onClick={() =>
                        setSelectedChoices((current) => ({ ...current, [currentAnswer.question.id]: choice.id }))
                      }
                    >
                      {choice.text}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap justify-between gap-2">
                <Button variant="outline" onClick={() => setCurrentIndex((index) => Math.max(index - 1, 0))}>
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>
                <Button
                  variant={flaggedQuestions[currentAnswer.question.id] ? "secondary" : "outline"}
                  onClick={() =>
                    setFlaggedQuestions((current) => ({
                      ...current,
                      [currentAnswer.question.id]: !current[currentAnswer.question.id]
                    }))
                  }
                >
                  <Flag className="h-4 w-4" />
                  {flaggedQuestions[currentAnswer.question.id] ? "Flagged" : "Flag question"}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setCurrentIndex((index) => Math.min(index + 1, answers.length - 1))}
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>

          <aside className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Progress</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  {answeredCount} of {answers.length} answered
                </p>
                <div className="grid grid-cols-5 gap-2">
                  {answers.map((answer, index) => (
                    <button
                      key={answer.id}
                      type="button"
                      className={cn(
                        "h-9 rounded-md border text-sm",
                        index === currentIndex && "border-primary",
                        selectedChoices[answer.question.id] && "bg-accent",
                        flaggedQuestions[answer.question.id] && "ring-2 ring-primary"
                      )}
                      onClick={() => setCurrentIndex(index)}
                    >
                      {index + 1}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
            <Button className="w-full" onClick={submitExam} disabled={isSubmitting}>
              <Send className="h-4 w-4" />
              Submit exam
            </Button>
          </aside>
        </div>
      ) : !error ? (
        <Card>
          <CardContent className="p-5 text-sm text-muted-foreground">Preparing your exam...</CardContent>
        </Card>
      ) : null}
    </AppShell>
  );
}
