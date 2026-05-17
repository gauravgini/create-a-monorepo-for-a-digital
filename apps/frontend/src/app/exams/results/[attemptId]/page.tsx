import { ExamResultView } from "@/components/exam-result-view";

type PageProps = {
  params: Promise<{ attemptId: string }>;
};

export default async function ResultPage({ params }: PageProps) {
  const { attemptId } = await params;
  return <ExamResultView attemptId={Number(attemptId)} />;
}
