import { ExamRunner } from "@/components/exam-runner";

type PageProps = {
  params: Promise<{ examId: string }>;
};

export default async function TakeExamPage({ params }: PageProps) {
  const { examId } = await params;
  return <ExamRunner examId={Number(examId)} />;
}
