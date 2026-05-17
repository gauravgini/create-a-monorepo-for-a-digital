from rest_framework.viewsets import ModelViewSet

from accounts.permissions import IsTeacherOrAdmin
from .models import MCQQuestion, Question
from .serializers import LegacyMCQQuestionSerializer, QuestionSerializer


class QuestionViewSet(ModelViewSet):
    serializer_class = QuestionSerializer
    permission_classes = [IsTeacherOrAdmin]

    def get_queryset(self):
        return Question.objects.select_related("course", "linked_slide").prefetch_related("choices").order_by("topic", "id")


class MCQQuestionViewSet(ModelViewSet):
    serializer_class = LegacyMCQQuestionSerializer
    permission_classes = [IsTeacherOrAdmin]

    def get_queryset(self):
        return MCQQuestion.objects.select_related("course").order_by("id")
