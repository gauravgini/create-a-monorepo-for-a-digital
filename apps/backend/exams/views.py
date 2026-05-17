from decimal import Decimal

from django.utils import timezone
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.viewsets import ModelViewSet

from accounts.permissions import IsTeacherOrAdmin
from mcq.models import Choice
from results.models import ExamResult
from .models import Exam, ExamAttempt, StudentAnswer
from .serializers import ExamAttemptSerializer, ExamSerializer, ResultAnswerSerializer, SubmitExamSerializer


class TeacherWriteMixin:
    def get_permissions(self):
        if self.action in ["create", "update", "partial_update", "destroy"]:
            return [IsTeacherOrAdmin()]
        return [IsAuthenticated()]


class ExamViewSet(TeacherWriteMixin, ModelViewSet):
    serializer_class = ExamSerializer

    def get_queryset(self):
        user = self.request.user
        queryset = Exam.objects.select_related("course").prefetch_related("questions", "questions__choices").order_by("title")
        if not user.is_authenticated:
            return queryset.none()
        if user.is_teacher or user.is_platform_admin:
            return queryset
        return queryset.filter(course__students=user, course__is_published=True, is_published=True)

    @action(detail=True, methods=["post"], permission_classes=[IsAuthenticated])
    def start(self, request, pk=None):
        exam = self.get_object()
        attempt = ExamAttempt.objects.create(
            exam=exam,
            student=request.user,
            max_score=Decimal(exam.questions.count()),
        )
        StudentAnswer.objects.bulk_create(
            [StudentAnswer(attempt=attempt, question=question) for question in exam.questions.all()]
        )
        return Response(ExamAttemptSerializer(attempt, context={"request": request}).data, status=201)


class ExamAttemptViewSet(ModelViewSet):
    serializer_class = ExamAttemptSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        queryset = (
            ExamAttempt.objects.select_related("exam", "exam__course", "student")
            .prefetch_related("answers", "answers__question", "answers__question__choices", "answers__selected_choice")
            .order_by("-started_at")
        )
        if user.is_teacher or user.is_platform_admin:
            return queryset
        return queryset.filter(student=user)

    @action(detail=True, methods=["post"])
    def save_answers(self, request, pk=None):
        attempt = self.get_object()
        if attempt.status == ExamAttempt.Status.SUBMITTED:
            return Response({"detail": "Submitted attempts cannot be changed."}, status=400)

        serializer = SubmitExamSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self._apply_answers(attempt, serializer.validated_data["answers"], grade=False)
        return Response(ExamAttemptSerializer(attempt, context={"request": request}).data)

    @action(detail=True, methods=["post"])
    def submit(self, request, pk=None):
        attempt = self.get_object()
        if attempt.status == ExamAttempt.Status.SUBMITTED:
            return Response(ExamAttemptSerializer(attempt, context={"request": request}).data)

        serializer = SubmitExamSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        score = self._apply_answers(attempt, serializer.validated_data["answers"], grade=True)
        attempt.score = Decimal(score)
        attempt.max_score = Decimal(attempt.answers.count())
        attempt.status = ExamAttempt.Status.SUBMITTED
        attempt.submitted_at = timezone.now()
        attempt.save(update_fields=["score", "max_score", "status", "submitted_at"])
        ExamResult.objects.update_or_create(
            exam=attempt.exam,
            student=attempt.student,
            defaults={"score": attempt.score, "max_score": attempt.max_score},
        )
        return Response(ExamAttemptSerializer(attempt, context={"request": request}).data)

    @action(detail=True, methods=["get"])
    def result(self, request, pk=None):
        attempt = self.get_object()
        return Response(
            {
                "attempt": ExamAttemptSerializer(attempt, context={"request": request}).data,
                "answers": ResultAnswerSerializer(attempt.answers.all(), many=True).data,
            }
        )

    def _apply_answers(self, attempt, answers_data, grade):
        answers_by_question = {answer.question_id: answer for answer in attempt.answers.all()}
        score = 0
        for item in answers_data:
            answer = answers_by_question.get(item["question_id"])
            if not answer:
                continue
            selected_choice = None
            selected_choice_id = item.get("selected_choice_id")
            if selected_choice_id:
                selected_choice = Choice.objects.filter(id=selected_choice_id, question_id=answer.question_id).first()
            answer.selected_choice = selected_choice
            answer.is_flagged = item.get("is_flagged", False)
            answer.answered_at = timezone.now() if selected_choice else None
            if grade:
                answer.is_correct = bool(selected_choice and selected_choice.is_correct)
                score += 1 if answer.is_correct else 0
            answer.save(update_fields=["selected_choice", "is_flagged", "answered_at", "is_correct"])
        return score
